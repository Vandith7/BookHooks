import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ipv4 } from './constants';

// Attach the stored JWT to every request made to our own API, so individual
// screens cannot forget the Authorization header. The token is never sent to
// third-party hosts (e.g. Google Books).
axios.interceptors.request.use(async (config) => {
    const url = config.url || '';
    const isOwnApi = url.startsWith(ipv4) || (!/^https?:\/\//i.test(url) && (config.baseURL || '').startsWith(ipv4));
    if (isOwnApi && !(config.headers && (config.headers.Authorization || config.headers.get?.('Authorization')))) {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});
