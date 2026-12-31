import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Contact",
    description: "MGT is a Mumbai based social gathering platform that conducts social activites, meeetups, fun games, trekkings and other relevant activites via online and offline mode."
}

const Contact = () => {
    return (
        <main
        className="w-full h-full flex justify-center items-center">
            <h1>welcome to about page</h1>
        </main>
    )
}

export default Contact;