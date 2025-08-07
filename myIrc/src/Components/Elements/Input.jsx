export default function Input({IPplaceholder, IPtype, IPname, IPchange, className}){
    return(
        <input
        className={className}
        // className="flex-grow px-5 py-3 text-black bg-transparent focus:outline-none placeholder-gray-500"
        placeholder={IPplaceholder}
        name={IPname}
        type={IPtype}
        onChange={(e)=>{IPchange(e)}}
        ></input>
    )
}