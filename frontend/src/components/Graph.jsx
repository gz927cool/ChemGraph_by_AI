import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

const Graph = ({ data, onNodeClick }) => {
  const chartRef = useRef(null);

  useEffect(() => {
    if (!chartRef.current || !data) return;

    const myChart = echarts.init(chartRef.current);
    
    // Prepare echarts data
    const nodes = data.nodes.map(node => ({
        id: String(node.id),
        name: node.name,
        symbolSize: 40,
        itemStyle: {
            color: node.badge === 'acid' ? '#d32f2f' : 
                   node.badge === 'base' ? '#388e3c' : 
                   node.badge === 'flammable' ? '#f57c00' : 
                   node.badge === 'toxic' ? '#7b1fa2' : 
                   node.badge === 'oxidizer' ? '#0288d1' : '#757575'
        },
        data: node // Store full node data
    }));

    const edges = data.edges.map(edge => ({
        source: String(edge.source_id),
        target: String(edge.target_id),
        lineStyle: {
            color: edge.rel_type === 'incomp' ? '#d32f2f' : '#1976d2',
            type: edge.rel_type === 'incomp' ? 'solid' : 'dashed'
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
            position: 'right',
            formatter: '{b}'
          },
          force: {
            repulsion: 300,
            edgeLength: 100
          }
        }
      ]
    };

    myChart.setOption(option);

    myChart.on('click', (params) => {
      if (params.dataType === 'node' && onNodeClick) {
        onNodeClick(params.data.data);
      }
    });

    const handleResize = () => {
        myChart.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      myChart.dispose();
    };
  }, [data, onNodeClick]);

  return <div ref={chartRef} style={{ width: '100%', height: '100%', minHeight: '600px' }} />;
};

export default Graph;
