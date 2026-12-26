import Navbar from '@/components/ui/Navbar'

const Header = () => {
    return (
        <header
        className="w-full flex justify-between items-center py-4 px-4 sm:px-10 md:px-16 2xl:px-20">
            <h1>Logo</h1>
            <Navbar />
            <button>login</button>
        </header>
    )
}

export default Header;