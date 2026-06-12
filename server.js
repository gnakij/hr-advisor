const express = require('express');
const path = require('path');
const knowledgeBase = require('./knowledge-base');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 问答API
app.post('/api/ask', (req, res) => {
  const { question } = req.body;
  
  if (!question || question.trim().length === 0) {
    return res.json({
      success: true,
      answer: '请输入您的问题',
      source: null
    });
  }

  const q = question.trim().toLowerCase();
  
  // 关键词匹配
  let bestMatch = null;
  let maxScore = 0;
  
  for (const item of knowledgeBase) {
    let score = 0;
    
    // 检查关键词
    for (const keyword of item.keywords) {
      if (q.includes(keyword.toLowerCase())) {
        score += 2;
      }
    }
    
    // 检查问题相似度
    if (q.includes(item.question.toLowerCase()) || 
        item.question.toLowerCase().includes(q)) {
      score += 3;
    }
    
    // 检查分类
    if (q.includes(item.category.toLowerCase())) {
      score += 1;
    }
    
    if (score > maxScore) {
      maxScore = score;
      bestMatch = item;
    }
  }
  
  // 阈值判断：至少匹配1个关键词
  if (bestMatch && maxScore >= 2) {
    res.json({
      success: true,
      answer: bestMatch.answer,
      source: bestMatch.source,
      category: bestMatch.category
    });
  } else {
    res.json({
      success: true,
      answer: '该问题暂未收录，请联系HR进一步确认。',
      source: null,
      category: null
    });
  }
});

// 获取所有政策分类
app.get('/api/categories', (req, res) => {
  const categories = [...new Set(knowledgeBase.map(item => item.category))];
  res.json({ success: true, categories });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🤖 AI员工政策顾问已启动: http://localhost:${PORT}`);
});
