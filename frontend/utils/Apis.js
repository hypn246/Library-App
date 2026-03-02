import axios from "axios";
import { ENV } from "../env";

export const BASE_URL = 'http://localhost:8000/';

export const endpoints = {
    'borrows': '/borrows/',
    'borrowReturn': (id) => `/borrows/${id}/return/`,
    
    'stats': '/learning-materials/stats/',
    'adminStats': '/learning-materials/admin-stats/',

    'learningMaterials': '/learning-materials/', 
    'learningMaterialDetail': (lmId) => `/learning-materials/${lmId}/detail/`,
    'learningMaterialPayment': (lmId) => `/learning-materials/${lmId}/detail/payment/`,
    'learningMaterialBorrow': (lmId) => `/learning-materials/${lmId}/borrow/`,
    'learningMaterialRate': (lmId) => `/learning-materials/${lmId}/rate/`,
    'learningMaterialUserRating': (lmId) => `/learning-materials/${lmId}/user-rating/`,

    'learningMaterialComments': (lmId) => `/learning-materials/${lmId}/comments/`,
    'learningMaterialUpdateComment': (lmId, commentId) => `/learning-materials/${lmId}/comments/${commentId}/`,
    'learningMaterialDeleteComment': (lmId, commentId) => `/learning-materials/${lmId}/comments/${commentId}/`,


    'learningMaterialCompare':(lmId, otherLmId)=> `/learning-materials/${lmId}/compare/${otherLmId}/`,

    'login': '/o/token/',
    'register': '/users/',
    'adminListUsers': '/users/admin-list/',
    'current_user': '/users/current-user/',
    'adminToggleUserActive': (userId) => `/users/${userId}/activate/`,

    'majors': '/major/',
    'receipts': '/reciept/',
    'tags': '/tags/',

    'systemAdmin': '/admin'
};

export const authApis = (token) => {
    return axios.create({
        baseURL: BASE_URL,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
};

export default axios.create({
    baseURL: BASE_URL
});