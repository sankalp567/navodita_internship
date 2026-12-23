import React, { useState } from "react";
import{ Principal } from "@dfinity/principal";
import { token } from "../../../declarations/token";

function Balance() {
  
  const [inputValue,setInput]=useState("");
  const [balanceResult,setBalance]=useState("");
  const [cryptoSymbol,setSymbol]=useState("");
  const [isHidden,setHidden]= useState(true);

  async function handleClick() {
    console.log("Balance Button Clicked");
    const principal = Principal.fromText(inputValue);
    // here we are creating Principal type from user input
    const balance = await token.balanceOf(principal);
    // we are pass pricipal to function in mo file
    setBalance(balance.toLocaleString());
    // here we are converting balance to string and setting balance using useState
    // console.log(balanceResult); 
    setSymbol(await token.getSymbol());
    setHidden(false);
  }


  return (
    <div className="window white">
      <label>Check account token balance:</label>
      <p>
        <input
          id="balance-principal-id"
          type="text"
          placeholder="Enter a Principal ID"
          value={inputValue}
          onChange={(e)=>setInput(e.target.value)}
        />
      </p>
      <p className="trade-buttons">
        <button
          id="btn-request-balance"
          onClick={handleClick}
        >
          Check Balance
        </button>
      </p>
      <p  hidden = {isHidden} >This account has a balance of {balanceResult} {cryptoSymbol}.</p>
      {/* here we are using hidden to hide this line untill button is clicked */}
    </div>
  );
}

export default Balance;
