import Navbar from '@/components/ui/Navbar'

const Header = () => {

    return (
        <header
        className="w-full flex justify-between items-center py-4 sm:py-6 px-4 sm:px-10 md:px-16 2xl:px-20">
            <h1>Logo</h1>
            <div
            className="hidden md:block">
                <Navbar />
            </div>
            <button>login</button>
        </header>
    )
}

export default Header;