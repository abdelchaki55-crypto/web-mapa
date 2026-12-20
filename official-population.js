/* Classify the official ASA feed, including new maps and temporary server names. */
(() => {
  'use strict';
  const excluded=/small\s*tribes|conquest|arkpocalypse|hardcore|casual|console|beginner|isolated|modded/i;
  const name=row=>String(row.Name||row.SessionName||row.name||'').replace(/\s*-\s*\(v[^)]+\)\s*$/i,'').trim();
  function eligible(row){
    if(row.IsOfficial!==undefined&&!['1','true'].includes(String(row.IsOfficial).toLowerCase()))return false;
    if(row.ClusterId!==undefined)return row.ClusterId==='PVPCrossplay';
    if(['1','true'].includes(String(row.SessionIsPve).toLowerCase()))return false;
    // The compact API contains names and population only. Official naming encodes
    // the same cluster; PVP3652-Dragontopia is a valid temporary crossplay server.
    return /-pvp(?:-|\d)/i.test(name(row))&&!excluded.test(name(row));
  }
  function serverId(row){const value=name(row);return (value.match(/(\d{3,5})$/)||value.match(/-PVP(\d{3,5})(?:-|$)/i))?.[1]||'';}
  function records(rows){
    const result=new Map();
    for(const row of rows||[]){const players=Number(row.NumPlayers??row.players);if(eligible(row)&&Number.isFinite(players)&&players>=0)result.set(serverId(row)||name(row),row);}
    return result;
  }
  window.RaptorOfficialPopulation=Object.freeze({eligible,serverId,records});
})();
