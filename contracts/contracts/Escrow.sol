// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Escrow is ReentrancyGuard {
    uint constant PLATFORM_FEE_CONSTANT = 1000;
    uint public collectedFees;
    address payable owner;
    enum EscrowState {
        FUNDED,
        COMPLETED,
        IN_PROGRESS,
        DISPUTED,
        PAID,
        REFUNDED,
        OBJECTED
    }
    struct EscrowData {
        address client;
        address payable freelancer;
        uint amount;
        EscrowState state;
        uint completedTime;
        uint deadline;
        uint disputeRaisedAt;
        uint duration;
        string ipfsCID;
    }
    mapping(bytes32 => EscrowData) public escrows;
    mapping(bytes32 => bytes) jobCID;
    event Deposited(bytes32 jobId, address client, uint amount);
    event AssignedFreelancer(bytes32 jobId, address);
    event CompletedTask(bytes32 jobId, address freelancer);
    event RaisedDispute(bytes32 jobId);
    event SettledDipsute(bytes32 jobId);
    event ReleasedFunds(bytes32 jobId);
    event WithdrawFunds(bytes32 jobId);
    event Refunded(bytes32 jobId);
    event RaisedObjection(bytes32 jobId);
    event SettledObjection(bytes32 jobId);

    modifier OnlyClient(bytes32 _jobId) {
        require(escrows[_jobId].client != address(0), "No such job exists");
        require(escrows[_jobId].client == msg.sender, "Not the client");
        _;
    }

    modifier OnlyFreelancer(bytes32 _jobId) {
        require(escrows[_jobId].freelancer != address(0), "No such job exists");
        require(escrows[_jobId].freelancer == msg.sender, "Not the freelancer");
        _;
    }

    constructor() {
        owner = payable(msg.sender);
    }

    function collectFees() external nonReentrant {
        require(msg.sender == owner, "Not the owner");
        uint feesToCollect = collectedFees;
        collectedFees = 0;
        (bool success, ) = owner.call{value: feesToCollect}("");
        require(success, "Payment Failed");
    }

    function deposit(
        bytes32 _jobId,
        uint _amount,
        uint _duration,
        string calldata _ipfsCID
    ) public payable {
        EscrowData storage escrow = escrows[_jobId];
        require(escrow.client == address(0), "Job already exists");
        require(_amount > 0, "Amount can not be zero");
        require(_duration > 0, "Duration can not be zero or less");
        uint fee = (_amount * PLATFORM_FEE_CONSTANT) / 10000;
        require(
            msg.value >= _amount + fee,
            "Client sent less than required funds"
        );
        require(
            msg.value <= _amount + fee,
            "Client sent more than required funds"
        );
        collectedFees += fee;
        escrow.client = msg.sender;
        escrow.amount = _amount;
        escrow.state = EscrowState.FUNDED;
        escrow.duration = _duration;
        escrow.ipfsCID = _ipfsCID;
        emit Deposited(_jobId, msg.sender, _amount);
    }

    function addFreelancer(
        bytes32 _jobId,
        address payable _freelancer
    ) public OnlyClient(_jobId) {
        EscrowData storage escrow = escrows[_jobId];
        require(
            _freelancer != address(0),
            "Can not pass an empty freelancer address"
        );
        require(
            escrow.freelancer == address(0),
            "You can not change the freelancer once assigned"
        );
        escrow.freelancer = _freelancer;
        escrow.state = EscrowState.IN_PROGRESS;
        escrow.deadline = block.timestamp + (escrow.duration * 1 days);
        emit AssignedFreelancer(_jobId, _freelancer);
    }

    function completeTask(bytes32 _jobId) public OnlyFreelancer(_jobId) {
        EscrowData storage escrow = escrows[_jobId];
        require(
            escrow.state == EscrowState.IN_PROGRESS,
            "Can not mark the job as completed now"
        );
        escrow.state = EscrowState.COMPLETED;
        // solhint-disable-next-line security/no-block-members
        escrow.completedTime = block.timestamp;
        emit CompletedTask(_jobId, escrow.freelancer);
    }

    function raiseDispute(bytes32 _jobId) public OnlyClient(_jobId) {
        EscrowData storage escrow = escrows[_jobId];
        require(
            escrow.state == EscrowState.IN_PROGRESS ||
                escrow.state == EscrowState.COMPLETED,
            "Can not raise dispute now"
        );
        if (escrow.state == EscrowState.IN_PROGRESS) {
            escrow.state = EscrowState.DISPUTED;
            escrow.disputeRaisedAt = block.timestamp;
            return;
        }
        // solhint-disable-next-line security/no-block-members
        require(
            block.timestamp <= escrow.completedTime + 3 days,
            "3 days have passed since job completion, can not raise a dispute now"
        );
        escrow.state = EscrowState.DISPUTED;
        escrow.disputeRaisedAt = block.timestamp;
        emit RaisedDispute(_jobId);
    }

    function settleDispute(
        bytes32 _jobId,
        bool _jobCompleted
    ) public OnlyClient(_jobId) {
        EscrowData storage escrow = escrows[_jobId];
        require(escrow.state == EscrowState.DISPUTED, "There is no dispute");
        if (_jobCompleted) {
            escrow.state = EscrowState.COMPLETED;
            if (escrow.completedTime == 0) {
                escrow.completedTime = block.timestamp;
            }
        } else {
            escrow.state = EscrowState.IN_PROGRESS;
            escrow.completedTime = 0;
        }
        emit SettledDipsute(_jobId);
    }

    function releaseFunds(
        bytes32 _jobId
    ) public nonReentrant OnlyClient(_jobId) {
        EscrowData storage escrow = escrows[_jobId];
        require(
            escrow.state == EscrowState.COMPLETED,
            "Job has not been completed yet"
        );
        uint amount = escrow.amount;
        address payable freelancer = escrow.freelancer;
        escrow.state = EscrowState.PAID;
        (bool success, ) = freelancer.call{value: amount}("");
        require(success, "Payment failed");
        emit ReleasedFunds(_jobId);
    }

    function withdrawFunds(
        bytes32 _jobId
    ) public nonReentrant OnlyFreelancer(_jobId) {
        EscrowData storage escrow = escrows[_jobId];
        require(
            escrow.state == EscrowState.COMPLETED,
            "Job has not been completed yet"
        );
        require(
            block.timestamp >= escrow.completedTime + 3 days,
            "Need to wait for a minimum of 3 days after the job has been completed"
        );
        address payable freelancer = escrow.freelancer;
        uint amount = escrow.amount;
        escrow.state = EscrowState.PAID;
        (bool success, ) = freelancer.call{value: amount}("");
        require(success, "Payment failed");
        emit WithdrawFunds(_jobId);
    }

    function getRefund(bytes32 _jobId) public nonReentrant OnlyClient(_jobId) {
        EscrowData storage escrow = escrows[_jobId];
        require(
            escrow.state != EscrowState.COMPLETED &&
                escrow.state != EscrowState.PAID &&
                escrow.state != EscrowState.REFUNDED,
            "Can not get refund now"
        );
        require(
            escrow.state != EscrowState.OBJECTED,
            "Can not refund right now, an objection has been raised by the freelancer"
        );
        if (escrow.state == EscrowState.DISPUTED) {
            require(
                escrow.disputeRaisedAt + 7 days <= block.timestamp,
                "You need to wait for 7 days after raising an dispute for refund"
            );
        } else if (escrow.state == EscrowState.IN_PROGRESS) {
            require(
                escrow.deadline <= block.timestamp,
                "Can not get refund right now"
            );
        }
        escrow.state = EscrowState.REFUNDED;
        address payable client = payable(escrow.client);
        uint fee = (escrow.amount * PLATFORM_FEE_CONSTANT) / 10000;
        (bool success, ) = client.call{value: escrow.amount + fee}("");
        require(success, "Payment failed");
        collectedFees -= fee;
        emit Refunded(_jobId);
    }

    function raiseObjection(bytes32 _jobId) public OnlyFreelancer(_jobId) {
        EscrowData storage escrow = escrows[_jobId];
        require(
            escrow.state == EscrowState.DISPUTED,
            "Objection can only be raised when there's a dispute"
        );
        escrow.state = EscrowState.OBJECTED;
        emit RaisedObjection(_jobId);
    }

    function settleObjection(bytes32 _jobId) public OnlyFreelancer(_jobId) {
        EscrowData storage escrow = escrows[_jobId];
        require(escrow.state == EscrowState.OBJECTED, "No objection to settle");
        escrow.state = EscrowState.COMPLETED;
        escrow.completedTime = block.timestamp;
        emit SettledObjection(_jobId);
    }
}
