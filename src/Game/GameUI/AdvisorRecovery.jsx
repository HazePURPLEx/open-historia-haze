import React, { useState } from "react";
import { uiString } from "../../runtime/translator.js";

export default function AdvisorRecovery({items, disabled, restore}) {
    const [picked,setPicked]=useState([]);
    const [busy,setBusy]=useState(false);
    const [error,setError]=useState(false);
    if (!items.length) return null;
    return <details style={{padding:"8px 12px",overflowY:"auto",maxHeight:"42%"}}>
        <summary style={{cursor:"pointer"}}>{uiString("Recover starting belongings")}</summary>
        <p>{uiString("Select only items missing since the start. Leave sold or given-away items unchecked. Your balance and outfit will stay the same.")}</p>
        {items.map(({id,name})=><label key={id} style={{display:"block",padding:"4px"}}>
            <input type="checkbox" disabled={busy||disabled} checked={picked.includes(id)}
                onChange={()=>setPicked(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])}/> {uiString(name)}
        </label>)}
        <button type="button" className="oh-tap-row" disabled={disabled||busy||!picked.length} onClick={async()=>{
            setError(false);
            setBusy(true);
            try { await restore(picked); setPicked([]); }
            catch { setError(true); }
            finally { setBusy(false); }
        }}>{uiString("Restore selected items once")}</button>
        {error && <p role="alert">{uiString("Recovery could not be confirmed. Check your belongings before trying again.")}</p>}
    </details>;
}
