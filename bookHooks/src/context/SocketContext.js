import React, { createContext, useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ipv4 } from '../assets/others/constants';

export const SocketContext = createContext();

const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const socketRef = useRef(null);

    useEffect(() => {
        // The server requires a JWT; read it fresh on every connection attempt
        const socketConnection = io(`${ipv4}`, {
            auth: cb => {
                AsyncStorage.getItem('token').then(token => cb({ token }));
            },
        });
        // Auth failures are not retried automatically (e.g. before login)
        let retry;
        socketConnection.on('connect_error', () => {
            clearTimeout(retry);
            retry = setTimeout(() => socketConnection.connect(), 3000);
        });
        socketRef.current = socketConnection;
        setSocket(socketConnection);

        // Cleanup on unmount
        return () => {
            clearTimeout(retry);
            socketConnection.disconnect();
        };
    }, []);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketProvider;
