import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Home",
  description: "Welcome to Mumbai Get Together"
}

const Home = () => {
  return (
    <div
    className="w-full h-auto flex justify-center items-center">
        Home Screen
    </div>
  )
}

export default Home;