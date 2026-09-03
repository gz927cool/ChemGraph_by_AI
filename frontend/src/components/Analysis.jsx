import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

const Analysis = ({ chemicals, graphData }) => {
  const pieRef = useRef(null);
  const barRef = useRef(null);
  const radarRef = useRef(null);
  const heatmapRef = useRef(null);
  
  const PALETTE = ['#FC413D','#00B95C','#FBBC04','#8B5CF6','#06B6D4','#3186FF','#FF6B6B','#F472B6','#34D399','#FB923C','#A78BFA'];

  useEffect(() => {
    if (!chemicals.length) return;

    let instances = [];
    const map = {};
    chemicals.forEach(c => { map[c.category] = (map[c.category] || 0) + 1; });
    const names = Object.keys(map);
    const values = Object.values(map);

    // Pie
    if (pieRef.current) {
        const chart = echarts.init(pieRef.current);
        chart.setOption({
            tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
            color: PALETTE,
            series: [{
                type: 'pie', radius: ['42%', '72%'], center: ['50%', '52%'],
                avoidLabelOverlap: true,
                itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 3 },
                label: { show: true, fontSize: 13, color: '#4A4A52', formatter: '{b}\n{d}%' },
                emphasis: { label: { fontSize: 15, fontWeight: 'bold' } },
                data: names.map((n, i) => ({ value: values[i], name: n }))
            }]
        });
        instances.push(chart);
    }

    // Bar
    if (barRef.current) {
        const chart = echarts.init(barRef.current);
        chart.setOption({
            tooltip: { trigger: 'axis' },
            grid: { left: '3%', right: '4%', bottom: '3%', top: '12%', containLabel: true },
            xAxis: {
                type: 'category', data: names,
                axisLabel: { fontSize: 11, color: '#6A6A71', rotate: 20 },
                axisLine: { lineStyle: { color: '#E5E5E5' } }
            },
            yAxis: {
                type: 'value',
                axisLabel: { fontSize: 11, color: '#6A6A71' },
                splitLine: { lineStyle: { color: '#F0F0F0' } }
            },
            series: [{
                type: 'bar', data: values, barWidth: 36,
                itemStyle: {
                borderRadius: [8, 8, 0, 0],
                color: (p) => PALETTE[p.dataIndex % PALETTE.length]
                }
            }]
        });
        instances.push(chart);
    }

    // Radar
    if (radarRef.current) {
        const chart = echarts.init(radarRef.current);
        const indicators = [
            { name: '毒性',   max: 10 },{ name: '腐蚀性', max: 10 },
            { name: '易燃性', max: 10 },{ name: '爆炸性', max: 10 },
            { name: '氧化性', max: 10 },{ name: '反应性', max: 10 }
        ];
        const radarChems = [
            { name: '硫酸',     values: [3,9,1,2,4,6], color: '#FC413D' },
            { name: '甲醇',     values: [7,2,9,3,1,3], color: '#FBBC04' },
            { name: '氰化钠',   values: [10,2,0,1,1,5], color: '#8B5CF6' },
            { name: '过氧化氢', values: [2,5,2,4,9,7], color: '#06B6D4' },
            { name: '硝酸铵',   values: [2,1,3,10,5,8], color: '#3186FF' }
        ];
        chart.setOption({
            tooltip: {},
            legend: {
                data: radarChems.map(c => c.name), bottom: 0,
                textStyle: { fontSize: 11, color: '#6A6A71' }
            },
            radar: {
                indicator: indicators, radius: '60%',
                axisName: { color: '#6A6A71', fontSize: 12 },
                splitArea: { areaStyle: { color: ['rgba(49,134,255,.02)', 'rgba(49,134,255,.04)'] } }
            },
            series: [{
                type: 'radar',
                data: radarChems.map(c => ({
                    value: c.values, name: c.name,
                    lineStyle: { color: c.color }, itemStyle: { color: c.color },
                    areaStyle: { color: c.color + '1f' }
                }))
            }]
        });
        instances.push(chart);
    }

    // Heatmap - skip if edges not ready
    if (heatmapRef.current && graphData.edges.length > 0) {
        const chart = echarts.init(heatmapRef.current);
        const count = Math.min(25, chemicals.length);
        const heatmapNames = chemicals.slice(0, count).map(c => c.name);
        const matrix = Array(count).fill(null).map(() => Array(count).fill(0));
        
        graphData.edges.forEach(({source_id, target_id, rel_type}) => {
            if (source_id < count && target_id < count) {
                if (rel_type === 'incomp') { matrix[source_id][target_id] = 2; matrix[target_id][source_id] = 2; }
                else { if (!matrix[source_id][target_id]) matrix[source_id][target_id] = 1; if (!matrix[target_id][source_id]) matrix[target_id][source_id] = 1; }
            }
        });

        const data = [];
        for (let i = 0; i < count; i++)
            for (let j = 0; j < count; j++)
                if (matrix[i][j]) data.push([j, i, matrix[i][j]]);

        chart.setOption({
            tooltip: {
                formatter(p) {
                const v = p.value[2];
                return heatmapNames[p.value[1]] + ' ↔ ' + heatmapNames[p.value[0]] + '<br>' +
                    (v === 2 ? '<span style="color:#FC413D">⛔ 禁忌</span>' : '<span style="color:#3186FF">🔗 相关</span>');
                }
            },
            grid: { left: '12%', right: '2%', bottom: '14%', top: '2%' },
            xAxis: {
                type: 'category', data: heatmapNames,
                axisLabel: { fontSize: 10, color: '#6A6A71', rotate: 45 },
                splitArea: { show: true, areaStyle: { color: ['rgba(0,0,0,.01)', 'rgba(0,0,0,.03)'] } }
            },
            yAxis: {
                type: 'category', data: heatmapNames,
                axisLabel: { fontSize: 10, color: '#6A6A71' },
                splitArea: { show: true, areaStyle: { color: ['rgba(0,0,0,.01)', 'rgba(0,0,0,.03)'] } }
            },
            visualMap: {
                min: 0, max: 2, show: true, orient: 'horizontal', bottom: 0, left: 'center',
                pieces: [
                { value: 0, color: '#F8F9FC', label: '无关' },
                { value: 1, color: '#93C5FD', label: '相关' },
                { value: 2, color: '#FC413D', label: '禁忌' }
                ],
                textStyle: { fontSize: 11, color: '#6A6A71' }
            },
            series: [{
                type: 'heatmap', data,
                itemStyle: { borderColor: '#fff', borderWidth: 1, borderRadius: 2 },
                emphasis: { itemStyle: { shadowBlur: 6, shadowColor: 'rgba(0,0,0,.2)' } }
            }]
        });
        instances.push(chart);
    }

    const handleResize = () => instances.forEach(c => c.resize());
    window.addEventListener('resize', handleResize);
    return () => {
        window.removeEventListener('resize', handleResize);
        instances.forEach(c => c.dispose());
    }

  }, [chemicals, graphData]);

  return (
    <section className="section" id="analysis">
      <div className="section-header">
        <div className="section-label">数据分析</div>
        <div className="section-title">危险化学品数据洞察</div>
        <div className="section-desc">多维度统计分析化学品危险特征、分类分布及禁忌关系</div>
      </div>
      <div className="charts-grid">
        <div className="chart-card"><h3><span className="icon" style={{background:'rgba(49,134,255,.1)', color:'var(--blue)'}}>◉</span>危险化学品分类分布</h3><div className="chart-container" ref={pieRef}></div></div>
        <div className="chart-card"><h3><span className="icon" style={{background:'rgba(252,65,61,.1)', color:'var(--red)'}}>▥</span>各类化学品数量统计</h3><div className="chart-container" ref={barRef}></div></div>
        <div className="chart-card"><h3><span className="icon" style={{background:'rgba(0,185,92,.1)', color:'var(--green)'}}>◎</span>化学品危害特征雷达图</h3><div className="chart-container" ref={radarRef}></div></div>
        <div className="chart-card"><h3><span className="icon" style={{background:'rgba(251,188,4,.1)', color:'#D4990A'}}>▦</span>化学品禁忌矩阵</h3><div className="chart-container tall" ref={heatmapRef}></div></div>
      </div>
    </section>
  );
};

export default Analysis;
