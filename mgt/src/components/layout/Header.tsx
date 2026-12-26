import Navbar from '@/components/ui/Navbar'

const Header = () => {
    return (
        <header
        className="w-full flex justify-between items-center py-4 px-20">
            <h1>Logo</h1>
            <Navbar />
            <button>login</button>
        </header>
    )
}

export default Header;