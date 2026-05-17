import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || 'mock_key' });

function resizeArtboard(layout, newWidth, newHeight) {
  const updated = structuredClone(layout);
  const rootId = updated.rootNodes[0];
  const artboard = updated.nodes[rootId];

  artboard.width = newWidth;
  artboard.height = newHeight;

  artboard.children.forEach((childId) => {
    const node = updated.nodes[childId];
    if (node) {
      node.x = node.nx * newWidth;
      node.y = node.ny * newHeight;
      node.width = node.nw * newWidth;
      node.height = node.nh * newHeight;
    }
  });
  return updated;
}

app.post('/api/chat', async (req, res) => {
  try {
    const { message, layout, history } = req.body;
    let currentLayout = structuredClone(layout);

    if (message.toLowerCase().includes('9:16') || message.toLowerCase().includes('story')) {
      currentLayout = resizeArtboard(currentLayout, 1080, 1920);
      return res.json({
        explanation: "Layout successfully resized to 9:16 aspect ratio.",
        updatedLayout: currentLayout
      });
    } else if (message.toLowerCase().includes('1:1') || message.toLowerCase().includes('post')) {
      currentLayout = resizeArtboard(currentLayout, 1080, 1080);
      return res.json({
        explanation: "Layout successfully resized to 1:1 aspect ratio.",
        updatedLayout: currentLayout
      });
    }

    res.json({
      explanation: `Command received: "${message}". Layout dimensions remained unchanged.`,
      updatedLayout: currentLayout
    });

  } catch (error) {
    res.status(500).json({ explanation: "Failed to process layout command.", updatedLayout: req.body.layout });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));