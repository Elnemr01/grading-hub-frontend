import React, { createContext, useContext, useState } from 'react'





const UserContext = createContext();

export const useAuth=()=> {
    return useContext(UserContext);
}

const UserProvider = ({ children }) => {
    
    const [gradingUser, setGradingUser] = useState(() => 
    localStorage.getItem("gradingUser") ? JSON.parse(localStorage.getItem("gradingUser")) : null
    )


    const data= {
        gradingUser,
        setGradingUser,
    }

    return (
        <UserContext.Provider value={data}>
            {children}
        </UserContext.Provider>
    )
}

export default UserProvider