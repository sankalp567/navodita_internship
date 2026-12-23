import ReactDOM from 'react-dom'
import React from 'react'
import App from "./components/App";
import { AuthClient } from "@dfinity/auth-client";

const init = async () => { 
  ReactDOM.render(<App />, document.getElementById("root"));

//   const authClient = await AuthClient.create();
// // authclient is api provided by dfinity for authentication 
// // we dont need to write frontend for it 
// if(AuthClient.isAuthenticated()){
//   ReactDOM.render(<App />, document.getElementById("root"));
// }else{
//   await AuthClient.login({
//     identityProvider :"https://identity.ic0.app/#authorize",
//     onSuccess: ()=>{
//       ReactDOM.render(<App />, document.getElementById("root"));
//       // upon successfull login we will render the web
//     }
//   })
// }

}

init();


