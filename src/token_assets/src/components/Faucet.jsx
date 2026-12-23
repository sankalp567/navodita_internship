import React, { useState } from "react";
import { token } from "../../../declarations/token"

function Faucet() {
  
  const [ isDisable, setDisable]= useState(false);
  // we are using disable for givemme button 
  const [buttonText,setText]= useState("gimme gimme");
  // we are using this for botton texxt 
  async function handleClick(event) {
    setDisable(true);
    const result = await token.payOut();
    setText(result);
    // console.log(buttonText);
    // setDisable(false);
  }

  return (
    <div className="blue window">
      <h2>
        <span role="img" aria-label="tap emoji">
          🚰
        </span>
        Faucet
      </h2>
      <label>Get your free DAngela tokens here! Claim 10,000 DANG coins to your account.</label>
      <p className="trade-buttons">
        <button id="btn-payout" onClick={handleClick}  disabled ={ isDisable}>
          {/* Gimme gimme */}
          {buttonText}
        </button>
      </p>
    </div>
  );
}

export default Faucet;
