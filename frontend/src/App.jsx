import React, { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getChemicals, searchChemicals, getGraphData } from './services/api';
import GraphCanvas from './components/GraphCanvas';
import Analysis from './components/Analysis';
import DetailPanel from './components/DetailPanel';
import './index.css';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [chemicals, setChemicals] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [graphData, setGraphData] = useState({ nodes: [], edges: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [showAll, setShowAll] = useState(false);
  
  const [selectedChem, setSelectedChem] = useState(null);
  
  const [stats, setStats] = useState({ total: 0, relations: 0, plans: 0 });

  useEffect(() => {
    async function loadData() {
      const chems = await getChemicals(0, 500);
      const graph = await getGraphData();
      setChemicals(chems);
      setSearchResults(chems);
      setGraphData(graph);
      setStats({
        total: chems.length,
        relations: graph.edges.length,
        plans: chems.length
      });
    }
    loadData();
  }, []);

  useEffect(() => {
    let ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.to('.hero-badge', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0)
        .to('.hero-title', { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0.3)
        .to('.hero-subtitle', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.9)
        .to('#heroSearch', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 1.1)
        .to('.hero-stats', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 1.3);
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (chemicals.length === 0) return;
    let ctx = gsap.context(() => {
      gsap.utils.toArray('.section-header,.chem-card').forEach(el => {
        gsap.fromTo(el, 
          {y: 40, opacity: 0},
          {y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true }}
        );
      });
      gsap.utils.toArray('.search-section,.graph-container').forEach(el => {
        gsap.fromTo(el, 
          {y: 50, opacity: 0},
          {y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true }}
        );
      });
    });
    return () => ctx.revert();
  }, [chemicals, searchResults]);

  useEffect(() => {
    let filtered = chemicals;
    if (filter !== 'all') {
      filtered = filtered.filter(c => c.category === filter);
    }
    if (searchQuery) {
      const lower = searchQuery.toLowerCase();
      filtered = filtered.filter(c => 
        c.name.includes(lower) || 
        (c.ename && c.ename.toLowerCase().includes(lower)) || 
        (c.cas && c.cas.includes(lower)) || 
        (c.formula && c.formula.toLowerCase().includes(lower))
      );
    }
    setSearchResults(filtered);
  }, [chemicals, filter, searchQuery]);

  const scrollToSearch = () => {
    document.getElementById('search').scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavScroll = (e, target) => {
    e.preventDefault();
    document.getElementById(target).scrollIntoView({ behavior: 'smooth' });
  };

  // Nav effect
  useEffect(() => {
    const handleScroll = () => {
      const nav = document.getElementById('mainNav');
      if(nav) nav.classList.toggle('scrolled', window.scrollY > 60);
      const btt = document.getElementById('btt');
      if(btt) btt.classList.toggle('show', window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav className="nav" id="mainNav">
        <div className="nav-logo">
          <div className="logo-icon">K</div>
          <span>ChemGraph Pro</span>
        </div>
        <div className="nav-links">
          <a href="#hero" onClick={(e)=>handleNavScroll(e,'hero')}>首页</a>
          <a href="#search" onClick={(e)=>handleNavScroll(e,'search')}>检索</a>
          <a href="#analysis" onClick={(e)=>handleNavScroll(e,'analysis')}>分析</a>
          <a href="#graph" onClick={(e)=>handleNavScroll(e,'graph')}>图谱</a>
        </div>
      </nav>

      <section className="hero" id="hero">
        <div className="hero-blobs"><div className="hero-blob"></div><div className="hero-blob"></div><div className="hero-blob"></div><div className="hero-blob"></div></div>
        <div className="hero-badge" style={{opacity:1, transform:'none'}}><span className="dot"></span>MSDS 数据驱动 · 实时更新</div>
        <h1 className="hero-title">化学品危险应急处置知识图谱</h1>
        <p className="hero-subtitle">基于物质安全数据表构建的化学品危险应急处置知识图谱系统，覆盖化学品基本信息、禁忌关系与应急处置全链路</p>
        <div className="hero-search" id="heroSearch">
          <input type="text" placeholder="搜索化学品名称、CAS号或分子式..." value={searchQuery} onChange={e => {setSearchQuery(e.target.value); scrollToSearch();}} id="heroSearchInput" />
          <button className="search-btn" onClick={scrollToSearch}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></button>
        </div>
        <div className="hero-stats">
          <div className="hero-stat"><div className="num">{stats.total}</div><div className="label">化学品数量</div></div>
          <div className="hero-stat"><div className="num">{stats.relations}</div><div className="label">禁忌关系</div></div>
          <div className="hero-stat"><div className="num">{stats.plans}</div><div className="label">处置方案</div></div>
        </div>
        <div className="scroll-hint"><span>向下滚动探索</span><div className="line"></div></div>
      </section>

      <section id="search">
        <div className="search-section">
          <div className="section-header">
            <div className="section-label">检索模块</div>
            <div className="section-title">化学品智能检索</div>
            <div className="section-desc">通过名称、CAS号或危险分类快速定位目标化学品，获取完整的MSDS应急处置信息</div>
          </div>
          <div className="search-bar-wrap">
            <input className="search-input-large" type="text" placeholder="输入化学品名称、CAS号..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            <button className="search-bar-btn">搜索</button>
          </div>
          <div className="filter-tags" id="filterTags">
            {['all', '腐蚀品', '易燃液体', '剧毒品', '氧化剂', '爆炸品', '有毒气体', '遇湿易燃', '有毒液体', '有害品', '易燃气体', '有毒品'].map(tag => (
              <span key={tag} className={`filter-tag ${filter === tag ? 'active' : ''}`} onClick={() => { setFilter(tag); setShowAll(false); }}>
                {tag === 'all' ? '全部' : tag}
              </span>
            ))}
          </div>
          <div className="result-count" id="resultCount">
            {searchQuery || filter !== 'all' ? `找到 ${searchResults.length} 个化学品` : `共 ${searchResults.length} 个化学品，显示前 ${showAll ? searchResults.length : Math.min(9, searchResults.length)} 个`}
          </div>
          
          <div className="search-results" id="searchResults">
            {(showAll || searchQuery ? searchResults : searchResults.slice(0, 9)).map(c => (
              <div key={c.id} className="chem-card" onClick={() => setSelectedChem(c)}>
                <div className={`card-badge ${c.badge}`}>{c.category}</div>
                <div className="card-name">{c.name}</div>
                <div className="card-ename">{c.ename}</div>
                <div className="card-info"><span>CAS: {c.cas}</span><span>{c.formula}</span></div>
                <div className="card-measures">{c.danger}</div>
                <div className="card-arrow">→</div>
              </div>
            ))}
            {!searchQuery && !showAll && searchResults.length > 9 && (
              <div className="show-more-wrap" style={{gridColumn:'1/-1', textAlign:'center', padding:'20px 0'}}>
                <button className="show-more-btn" onClick={() => setShowAll(true)}>
                  显示全部 {searchResults.length} 个化学品
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <Analysis chemicals={chemicals} graphData={graphData} />

      <section className="section graph-section" id="graph">
        <div className="section-header">
          <div className="section-label">知识图谱</div>
          <div className="section-title">化学品关系交互图谱</div>
          <div className="section-desc">可视化呈现化学品之间的禁忌与关联关系，点击节点查看详细信息</div>
        </div>
        <div className="graph-container">
          <div className="graph-canvas-wrap">
            <GraphCanvas data={graphData} onNodeClick={setSelectedChem} />
            <div className="graph-legend">
              <h4>图例</h4>
              <div className="legend-items">
                <div className="legend-item"><span className="legend-dot" style={{background:'var(--red)'}}></span>腐蚀品/酸类</div>
                <div className="legend-item"><span className="legend-dot" style={{background:'var(--green)'}}></span>碱类</div>
                <div className="legend-item"><span className="legend-dot" style={{background:'var(--yellow)'}}></span>易燃液体</div>
                <div className="legend-item"><span className="legend-dot" style={{background:'var(--purple)'}}></span>剧毒品</div>
                <div className="legend-item"><span className="legend-dot" style={{background:'var(--cyan)'}}></span>氧化剂</div>
                <div className="legend-item"><span className="legend-dot" style={{background:'var(--blue)'}}></span>活泼金属</div>
                <div className="legend-item"><span className="legend-line" style={{background:'var(--red)'}}></span>禁忌</div>
                <div className="legend-item"><span className="legend-line" style={{background:'var(--blue)'}}></span>相关</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-line"></div>
        <p>化学品危险应急处置知识图谱 · 基于MSDS数据构建 (React Edition)</p>
        <p style={{marginTop:'6px', fontSize:'12px'}}>数据仅供参考，实际应急处置请以官方MSDS为准</p>
      </footer>

      <DetailPanel chem={selectedChem} onClose={() => setSelectedChem(null)} graphData={graphData} />
      
      <button id="btt" className="back-to-top" title="回到顶部" onClick={()=>window.scrollTo({top:0, behavior:'smooth'})}>↑</button>
    </>
  );
}

export default App;
