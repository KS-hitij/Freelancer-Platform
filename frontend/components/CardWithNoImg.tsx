export default function CardWithNoImg({title,width,btnAction}:{title:string,width:string,btnAction:string}) {
    return (
        <div className={`card bg-base-200 w-${width} shadow-sm hover:scale-125 transition hover:cursor-pointer`}>
            <div className="card-body">
                <h2 className="card-title font-bold text-center">{title}</h2>
            </div>
        </div>
    )
}