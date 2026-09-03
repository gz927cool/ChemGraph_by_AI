import React, { useState } from 'react';

const DetailPanel = ({ chem, onClose, graphData }) => {
  const [tab, setTab] = useState('basic');

  if (!chem) return null;

  const color = 
    chem.badge === 'acid' ? '#FC413D' :
    chem.badge === 'base' ? '#00B95C' :
    chem.badge === 'flammable' ? '#FBBC04' :
    chem.badge === 'toxic' ? '#8B5CF6' :
    chem.badge === 'oxidizer' ? '#06B6D4' :
    chem.badge === 'explosive' ? '#FC413D' :
    chem.badge === 'reactive' ? '#3186FF' :
    chem.badge === 'harmful' ? '#6A6A71' :
    chem.badge === 'gas' ? '#06B6D4' : '#3186FF';

  // Compute linked chems
  const linked = graphData.edges
    .filter(e => (e.source_id === chem.id || e.target_id === chem.id) && e.rel_type === 'incomp')
    .map(e => graphData.nodes.find(n => n.id === (e.source_id === chem.id ? e.target_id : e.source_id)))
    .filter(n => n);

  return (
    <>
      <div className="detail-overlay show" onClick={onClose}></div>
      <div className="detail-panel show">
        <div className="detail-header">
          <button className="detail-close" onClick={onClose}>✕</button>
          <div className={`detail-badge ${chem.badge}`} style={{background: color+'1a', color}}>
            {chem.category}
          </div>
          <div className="detail-name">{chem.name}</div>
          <div className="detail-ename">{chem.ename}</div>
          <div className="detail-meta">
            <span className="detail-meta-item">CAS: {chem.cas}</span>
            <span className="detail-meta-item">{chem.formula}</span>
            <span className="detail-meta-item">闪点: {chem.flash || '-'}</span>
            <span className="detail-meta-item">沸点: {chem.bp || '-'}</span>
          </div>
        </div>
        <div className="detail-tabs">
          <span className={`detail-tab ${tab==='basic'?'active':''}`} onClick={()=>setTab('basic')}>基本信息</span>
          <span className={`detail-tab ${tab==='danger'?'active':''}`} onClick={()=>setTab('danger')}>危险特性</span>
          <span className={`detail-tab ${tab==='emergency'?'active':''}`} onClick={()=>setTab('emergency')}>应急处置</span>
          <span className={`detail-tab ${tab==='incomp'?'active':''}`} onClick={()=>setTab('incomp')}>禁忌物质</span>
        </div>
        <div className="detail-body">
          {tab === 'basic' && (
            <div className="detail-block"><h4>📋 基本信息</h4>
              <p><b>中文名：</b>{chem.name}</p><p><b>英文名：</b>{chem.ename}</p>
              <p><b>CAS号：</b>{chem.cas}</p><p><b>分子式：</b>{chem.formula}</p>
              <p><b>外观：</b>{chem.appearance}</p><p><b>闪点：</b>{chem.flash}</p>
              <p><b>沸点：</b>{chem.bp}</p><p><b>危险类别：</b>{chem.category}</p>
            </div>
          )}
          {tab === 'danger' && (
             <div className="detail-block"><h4>⚠️ 危险特性</h4><p>{chem.danger}</p></div>
          )}
          {tab === 'emergency' && (
             <>
               <div className="detail-block"><h4>🔥 灭火方法</h4><p>{chem.fire}</p></div>
               <div className="detail-block"><h4>💧 泄漏应急处理</h4><p>{chem.leak}</p></div>
               <div className="detail-block"><h4>🏥 急救措施</h4>
                 <div className="aid-grid">
                   {chem.aid?.skin && <div className="aid-item"><div className="aid-label">皮肤接触</div><p>{chem.aid.skin}</p></div>}
                   {chem.aid?.eye && <div className="aid-item"><div className="aid-label">眼睛接触</div><p>{chem.aid.eye}</p></div>}
                   {chem.aid?.inhale && <div className="aid-item"><div className="aid-label">吸入</div><p>{chem.aid.inhale}</p></div>}
                   {chem.aid?.ingest && <div className="aid-item"><div className="aid-label">食入</div><p>{chem.aid.ingest}</p></div>}
                 </div>
               </div>
             </>
          )}
          {tab === 'incomp' && (
             <>
               <div className="detail-block"><h4>🚫 禁忌物质</h4>
                 <div className="incomp-tags">
                   {chem.incomp?.map((t, i) => <span key={i} className="incomp-tag">{t}</span>)}
                 </div>
               </div>
               <div className="detail-block"><h4>📊 关联化学品</h4>
                 <ul>
                   {linked.map(n => (
                     <li key={n.id}>{n.name} ({n.ename}) — <span style={{color:'var(--red)'}}>禁忌</span></li>
                   ))}
                 </ul>
               </div>
             </>
          )}
        </div>
      </div>
    </>
  );
};

export default DetailPanel;
