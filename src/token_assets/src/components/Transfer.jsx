import React, { useState } from "react";
import { token } from "../../../declarations/token";
import{ Principal } from "@dfinity/principal";

function Transfer() {

  const [recipientId, setId] = useState("");
  const [ amount , setAmount]= useState("");
  // we use above to get value form user
  const [ isDisable, setDisable]= useState(false);

  const [buttonText,setText]= useState("");
  // we are using this for botton texxt 
  const [isHidden,setHidden]= useState(true);

  
  async function handleClick() {
    setHidden(true);
    // by this we are hidden text in <p> when user click button again 
    setDisable(true);
    const recipient = Principal.fromText(recipientId);
    // this is to convert recipentid from text to principal 
    const amountToTransfer = Number(amount);
    // this is to convert ampunt from text to Nat
    const result = await token.transfer(recipient,amountToTransfer);

    setText(result);
    setHidden(false);
    setDisable(false);
  }
    

  return (
    <div className="window white">
      <div className="transfer">
        <fieldset>
          <legend>To Account:</legend>
          <ul>
            <li>
              <input
                type="text"
                id="transfer-to-id"
                value={recipientId}
                onChange={(e)=>setId(e.target.value)}
                // to get value from input
              />
            </li>
          </ul>
        </fieldset>
        <fieldset>
          <legend>Amount:</legend>
          <ul>
            <li>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e)=>setAmount(e.target.value)}
              />
            </li>
          </ul>
        </fieldset>
        <p className="trade-buttons">
          <button id="btn-transfer" onClick={handleClick}  disabled ={isDisable}>
            Transfer
          </button>
        </p>
        <p hidden={isHidden}>{buttonText}</p> 
        {/* this is act as feedback */}
      </div>
    </div>
  );
}

export default Transfer;
