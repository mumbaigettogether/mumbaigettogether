import { connectDB } from '@/config/mongodb.config'
import User, { IUser } from '@/model/user.model';

export const getUsers = async () => {
    await connectDB();

    return await User.find({ createdAt: -1 })
}

export const getUser = async ( id: string ) => {
    await connectDB();

    return await User.findById(id)
}

export const getUserByEmail = async ( email: string) => {
    await connectDB()

    return await User.findOne({ email });
}

export const createUser = async ( data: IUser ) => {
    await connectDB()

    return await User.create(data);
}

export const createUsers = async ( data: IUser[] ) => {
    await connectDB()

    return await User.insertMany(data);
}

export const updateUser = async ( id: string, data: IUser ) => {
    await connectDB();

    return await User.findByIdAndUpdate(id, data, {
        returnDocument: 'after',
        runValidators: true
    })
}

export const updateUserByEmail = async ( email: string, data: Partial<IUser>, id: string ) => {
    await connectDB();

    return await User.findOneAndUpdate({ email, _id: id, ...(data.phone ? { phone: null } : {}) }, { $set: data }, {
        returnDocument: 'after',
        runValidators: true
    })
}

export const deleteUser = async ( id: string ) => {
    await connectDB();

    return await User.findByIdAndDelete(id);
}

export const deleteUsers = async () => {
    await connectDB();

    return await User.deleteMany();
}

export const deleteUserByEmail = async (email: string) => {
    await connectDB();

    return await User.findOneAndDelete({ email })
}
