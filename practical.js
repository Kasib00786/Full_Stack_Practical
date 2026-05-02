const express = require('express');
const mongoose = require('mongoose');
const shortid = require('shortid');

const app = express();
app.use(express.json());

mongoose.connect('mongodbURL');

const urlSchema = new mongoose.Schema({
  originalUrl: String,
  shortId: { type: String, unique: true },
  clickCount: { type: Number, default: 0 },
});

const Url = mongoose.model('Url', urlSchema);

app.post('/shorten', async (req, res) => {
  const { originalUrl } = req.body;
  const shortId = shortid.generate();
  
  const newUrl = new Url({ originalUrl, shortId });
  await newUrl.save();
  
  res.json({ shortId });
});

app.get('/:shortId', async (req, res) => {
  const { shortId } = req.params;
  const url = await Url.findOne({ shortId });
  
  if (url) {
    url.clickCount += 1;
    await url.save();
    res.redirect(url.originalUrl);
  } else {
    res.status(404).send('URL not found');
  }
});

app.patch('/:shortId', async (req, res) => {
  const { shortId } = req.params;
  const { originalUrl, clickCount } = req.body;
  
  const url = await Url.findOne({ shortId });
  
  if (url) {
    if (originalUrl) url.originalUrl = originalUrl;
    if (clickCount !== undefined) url.clickCount = clickCount;
    
    await url.save();
    res.json({ message: 'URL updated successfully' });
  } else {
    res.status(404).send('URL not found');
  }
});

app.listen(3000, () => {
  console.log('Server is running on port 3000')
});