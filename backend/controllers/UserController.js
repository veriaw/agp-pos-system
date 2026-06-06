import User from "../models/UserModel.js";
import supaBase from "../configs/Auth.js";

const UserController = {
  signInUser: async (req, res) => {
    try {
      const { email, password } = req.body;
        const { data, error } = await supaBase.auth.signInWithPassword({ email, password });
        if (error) {
            console.error("Supabase sign-in error:", error);
            return res.status(401).json({ error: "Invalid email or password" });
        }
        // For demonstration, we are not hashing passwords. In production, use bcrypt or similar.
        if (!data.user) {
            return res.status(404).json({ error: "User not found" });
        }
        res.cookie("accessToken", data.session.access_token, {
            httpOnly: false,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            path: "/",
        })
        .status(200)
        .json({ message: "Authentication successful", User: data.user, accessToken: data.session.access_token });
    } catch (error) {
        console.error("Error authenticating User:", error);
        res.status(500).json({ error: "Failed to authenticate User" });
    }
    },

    signUpUser: async (req, res) => {
        try {   
            const { name, email, phone, address, password } = req.body;
            const { data, error } = await supaBase.auth.signUp({ 
                email, 
                password
            });
            if (error) {
                console.error("Supabase sign-up error:", error);
                return res.status(500).json({ error: "Failed to create User in Supabase" });
            }
            const newUser = await User.create({
                name,
                email,
                phone,
                address,
                role_id: 2, // Default to 'User' role
            });
            res.status(201).json({ message: "User registered successfully", User: newUser });
        } catch (error) {
            console.error("Error creating User:", error);
            res.status(500).json({ error: "Failed to create User" });
        }  
    },

    signOutUser: async (req, res) => {
        try {
            const { error } = await supaBase.auth.signOut();
            if (error) {
                console.error("Supabase sign-out error:", error);
                return res.status(500).json({ error: "Failed to sign out User" });
            }
            res
            .clearCookie("accessToken",{
                httpOnly: true,
                secure: false,
                sameSite: "lax",
                path: "/",
            })
            .status(200).json({ message: "Sign-out successful" });
        } catch (error) {
            console.error("Error signing out User:", error);
            res.status(500).json({ error: "Failed to sign out User" });
        }
    }
};

export default UserController;
