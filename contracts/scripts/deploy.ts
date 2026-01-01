import { network } from "hardhat";

async function main() {
    const { ethers } = await network.connect({
        network: "sepolia",
        chainType: "l1",
    });
    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy();
    console.log("Waiting for the deployment tx to confirm");

    await escrow.waitForDeployment();
    const address = await escrow.getAddress();

    console.log("Deployment successful!, address: ",address);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });