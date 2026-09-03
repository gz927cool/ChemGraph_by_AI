import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';

const GraphCanvas = ({ data, onNodeClick }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (!chartRef.current || !data.nodes.length) return;

    if (!chartInstance.current) {
        chartInstance.current = echarts.init(chartRef.current);
    }
    const myChart = chartInstance.current;
    
    const BADGE_COLORS = {
        acid:      '#FC413D',
        base:      '#00B95C',
        flammable: '#FBBC04',
        toxic:     '#8B5CF6',
        oxidizer:  '#06B6D4',
        explosive: '#FC413D',
        reactive:  '#3186FF',
        harmful:   '#6A6A71',
        gas:       '#06B6D4'
    };

    const nodes = data.nodes.map(node => ({
        id: String(node.id),
        name: node.name,
        symbolSize: 48 + (node.incomp ? node.incomp.length * 2 : 0),
        itemStyle: {
            color: BADGE_COLORS[node.badge] || '#3186FF',
            borderColor: '#fff',
            borderWidth: 2
        },
        data: node
    }));

    const edges = data.edges.map(edge => ({
        source: String(edge.source_id),
        target: String(edge.target_id),
        lineStyle: {
            color: edge.rel_type === 'incomp' ? 'rgba(252,65,61,0.5)' : 'rgba(49,134,255,0.4)',
            type: edge.rel_type === 'incomp' ? 'dashed' : 'solid',
            width: edge.rel_type === 'incomp' ? 2 : 1.5
        }
    }));

    const option = {
      tooltip: {
        trigger: 'item',
        formatter: (params) => {
          if (params.dataType === 'node') {
            return `<b>${params.data.name}</b><br/>CAS: ${params.data.data.cas}<br/>Category: ${params.data.data.category}`;
          }
          return '';
        }
      },
      series: [
        {
          type: 'graph',
          layout: 'force',
          data: nodes,
          links: edges,
          roam: true,
          label: {
            show: true,
            position: 'inside',
            formatter: '{b}',
            color: '#fff',
            fontSize: 12,
            textBorderColor: 'transparent',
            textBorderWidth: 0,
            textShadowColor: 'rgba(0,0,0,0.5)',
            textShadowBlur: 3
          },
          force: {
            repulsion: 400,
            edgeLength: 120,
            gravity: 0.1
          }
        }
      ]
    };

    myChart.setOption(option);

    // Only bind event once
    myChart.off('click');
    myChart.on('click', (params) => {
      if (params.dataType === 'node' && onNodeClick) {
        onNodeClick(params.data.data);
      }
    });

    const handleResize = () => myChart.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, onNodeClick]);

  return (
    <>
      <div ref={chartRef} style={{ width: '100%', height: '100%' }} />
      <div className="graph-controls">
        <button className="graph-ctrl-btn" onClick={() => chartInstance.current?.dispatchAction({type: 'dataZoom', dataZoomIndex: 0, end: 120}) } title="放大">+</button>
        <button className="graph-ctrl-btn" onClick={() => chartInstance.current?.dispatchAction({type: 'dataZoom', dataZoomIndex: 0, end: 80}) } title="缩小">−</button>
        <button className="graph-ctrl-btn" onClick={() => chartInstance.current?.setOption({series:[{zoom: 1}]})} title="重置">⟲</button>
      </div>
    </>
  );
};

export default GraphCanvas;
