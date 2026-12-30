import axios from "axios";
import { registrarInterceptores } from "./interceptors.js";

const baseURL = import.meta.env.VITE_API_BASE_URL;
// console.log(baseURL);

/** Cliente HTTP compartilhado. */
export const httpClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

registrarInterceptores(httpClient);

axios.interceptors
  .response
  .use((response) => {
    return response;
  }, (error) => {
    return Promise.reject(error);
  });

/**
 * responsável por fazer requisições para toda a api
 * ${apiurl}${url} = server/url
 * factory funtion const Apiservice = (apiurl) => {}
 *
 * @param Apiservice - recebe a prop (apiurl), a url que recebe uma api
 * @return url - recebe a url do backend - Controller
 * */

const Apiservice = (apiurl) => {
  return {
    //apiurl: apiurl,
    /**metodos**/

    post: (url, objeto) => {
      const requestUrl = `${apiurl}${url}`;
      return httpClient.post(requestUrl, objeto);
    },
    put: (url, objeto) => {
      const requestUrl = `${apiurl}${url}`;
      return httpClient.put(requestUrl, objeto);
    },
    delete:(url) => {
      const requestUrl = `${apiurl}${url}`;
      return httpClient.delete(requestUrl);
    },
    get: (url) => {
      const requestUrl = `${apiurl}${url}`;
      return httpClient.get(requestUrl);
    },
  }
}

export default Apiservice;

// registrarToken(token) {
//   if (token){
//     httpClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
//   }
// },