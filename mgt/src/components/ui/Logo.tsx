"use client"

import Image from "next/image";

const Logo = () => {

    return (
        <Image
        src={'/logo/mgt_logo.svg'}
        alt="MGT Logo"
        width={40}
        height={40} 
        />
    )
}

export default Logo