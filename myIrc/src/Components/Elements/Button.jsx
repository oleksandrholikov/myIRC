export default function Button({btnTitle, btnHeandler}){
    return(
        <button 
        className="rounded-full p-3 hover:cursor-pointer text-[#4b3bff]"
        style={{backgroundColor: "#e2e2e2"}}
        onClick={btnHeandler}
        >       
        {btnTitle}     
        </button>

    )
}