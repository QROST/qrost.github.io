(function () {
  'use strict';

  window.AI_ART_PRESO_TIMELINE = {
    lanes: [
      { id: 'perception', zh: '感知', en: 'Perception', color: 'var(--lane-perception)' },
      { id: 'generation', zh: '生成', en: 'Generation', color: 'var(--lane-generation)' },
      { id: 'language', zh: '语言', en: 'Language', color: 'var(--lane-language)' },
      { id: 'time', zh: '时间', en: 'Time / Motion', color: 'var(--lane-time)' },
      { id: 'spatial', zh: '空间', en: 'Spatial 3D', color: 'var(--lane-spatial)' },
      { id: 'world', zh: '世界', en: 'World / Action', color: 'var(--lane-world)' }
    ],
    // Dates refer to the linked paper, release, exhibition opening or tutorial.
    // Keep existing IDs for the original records when splitting combined entries.
    nodes: [
      {
        id: 'cnn-lenet', year: 1989, date: '1989.12', lane: 'perception', org: 'LeCun et al.',
        key: false, studioWork: false, url: 'https://doi.org/10.1162/neco.1989.1.4.541',
        zh: { name: '手写邮编识别（早期卷积网络）', summary: '从手写数字样本学习笔画特征。', delta: '同一组权重可以在不同位置寻找相似笔画。' },
        en: { name: 'Handwritten ZIP code recognition', summary: 'A neural network learns to recognize handwritten digits.', delta: 'Shared weights detect similar strokes in different positions.' }
      },
      {
        id: 'lenet5', year: 1998, date: '1998.11', lane: 'perception', org: 'LeCun et al.',
        key: false, studioWork: false, url: 'https://doi.org/10.1109/5.726791',
        zh: { name: 'LeNet-5（文档识别）', summary: '用卷积网络识别手写数字。', delta: '文档识别还需要把连续笔迹分成单个数字。' },
        en: { name: 'LeNet-5', summary: 'A convolutional network reads handwritten digits.', delta: 'Reading documents also means separating digits in a string.' }
      },
      {
        id: 'photo-tour', year: 2006, date: '2006', lane: 'spatial', org: 'Snavely, Seitz & Szeliski',
        key: false, studioWork: false, url: 'https://phototour.cs.washington.edu/',
        zh: { name: 'Photo Tourism', summary: '从旅行照片估算各张照片的拍摄位置，重建稀疏点云。', delta: '不同游客拍到的同一扇窗，能把两个视角连起来。' },
        en: { name: 'Photo Tourism', summary: 'Shared details in tourist photographs reveal camera positions and a sparse 3D scene.', delta: 'A window seen by two visitors connects their views.' }
      },
      {
        id: 'alexnet', year: 2012, date: '2012', lane: 'perception', org: 'University of Toronto',
        key: true, studioWork: false, url: 'https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html',
        zh: { name: 'AlexNet', summary: '团队用 GPU 训练深层卷积网络，在 ImageNet 上识别图像。', delta: '比较分类结果时，留意背景是否影响判断。' },
        en: { name: 'AlexNet', summary: 'The team trained a deep convolutional network on GPUs to classify ImageNet photos.', delta: 'Does the background influence the predicted label?' }
      },
      {
        id: 'devise', year: 2013, date: '2013', lane: 'language', org: 'Frome et al. / Google',
        key: false, studioWork: false, url: 'https://research.google/pubs/devise-a-deep-visual-semantic-embedding-model/',
        zh: { name: 'DeViSE（图像与词义）', summary: '模型把图像特征和词语放进同一个空间，给图中的物体找名称。', delta: '即使训练图片里没有某个类别，模型也能借助词义尝试辨认它。' },
        en: { name: 'DeViSE', summary: 'The model places images and words in a shared space to name the objects it sees.', delta: 'Word meanings can help it recognize categories absent from the training images.' }
      },
      {
        id: 'vae', year: 2013, date: '2013.12', lane: 'generation', org: 'Kingma & Welling',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1312.6114',
        zh: { name: 'VAE（变分自编码器）', summary: '编码器把图像压缩成一组参数，解码器据此重建图像。', delta: '可以在压缩表示中采样，再把样本解码成图像。' },
        en: { name: 'VAE (Variational Autoencoder)', summary: 'The encoder describes an image as a probability distribution. The decoder reconstructs it from a sample.', delta: 'Sample the compressed representation and decode it into an image.' }
      },
      {
        id: 'gan', year: 2014, date: '2014.06', lane: 'generation', org: 'Goodfellow et al.',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/1406.2661',
        zh: { name: 'GAN（生成对抗网络）', summary: '生成器与判别器在对弈中逼近真实数据分布。', delta: '判别器学到了哪些会让一张图显得真实的线索？' },
        en: { name: 'GAN (Generative Adversarial Network)', summary: 'Generator and discriminator compete in a minimax game.', delta: 'Which cues make a generated image look convincing to the discriminator?' }
      },
      {
        id: 'vgg', year: 2014, date: '2014.09', lane: 'perception', org: 'Simonyan & Zisserman',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1409.1556',
        zh: { name: 'VGG 卷积网络', summary: '把多层 3 × 3 的小卷积核叠起来识别图像。', delta: '风格迁移可以读取不同层的特征，分别比较纹理和构图。' },
        en: { name: 'VGG networks', summary: 'VGG stacks layers of small 3 × 3 filters for image recognition.', delta: 'Style transfer uses features at different depths to compare textures and composition.' }
      },
      {
        id: 'diffusion-2015', year: 2015, date: '2015.03', lane: 'generation', org: 'Sohl-Dickstein et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1503.03585',
        zh: { name: '扩散概率模型', summary: '借鉴热力学扩散，通过逐步加噪与逆向去噪建模分布。', delta: '生成时从噪声出发，逐步形成图像。' },
        en: { name: 'Diffusion Probabilistic Models', summary: 'Learns data distributions by reversing a gradual noising process.', delta: 'Sampling starts with noise and gradually produces an image.' }
      },
      {
        id: 'flownet', year: 2015, date: '2015.04', lane: 'time', org: 'Dosovitskiy et al.',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/1504.06852',
        zh: { name: 'FlowNet（深度光流估计）', summary: '用 CNN 直接预测相邻帧之间的像素运动矢量场。', delta: '观察一个点在前后两帧里移动了多远。' },
        en: { name: 'FlowNet', summary: 'Predicts dense optical flow fields between frames using CNNs.', delta: 'Track how far a point moves between two frames.' }
      },
      {
        id: 'yolo', year: 2015, date: '2015.06', lane: 'perception', org: 'Redmon et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1506.02640',
        zh: { name: 'YOLO（实时目标检测）', summary: '单次前馈即可完成场景对象定位与分类。', delta: '物体框标出大致位置，边界仍需细化。' },
        en: { name: 'YOLO', summary: 'Single-pass real-time object detection and localization.', delta: 'A box locates an object but leaves its precise outline open.' }
      },
      {
        id: 'deepdream', year: 2015, date: '2015.06', lane: 'generation', org: 'Google',
        key: true, studioWork: true, url: 'https://research.google/blog/inceptionism-going-deeper-into-neural-networks/',
        zh: { name: 'DeepDream（深度梦境）', summary: '让分类网络反复强化它在图中认出的特征。', delta: '反复放大同一特征，云层里会浮现眼睛和动物轮廓。' },
        en: { name: 'DeepDream', summary: 'A classifier repeatedly amplifies patterns it recognizes in a picture.', delta: 'Repeated passes can bring out eyes and animal shapes in clouds.' }
      },
      {
        id: 'nst', year: 2015, date: '2015.08', lane: 'generation', org: 'Gatys et al.',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/1508.06576',
        zh: { name: 'Neural Style Transfer（神经风格迁移）', summary: '保留一幅图的构图，借用另一幅图的纹理和色彩。', delta: '同一幅构图可以试用不同画作的纹理。' },
        en: { name: 'Neural Style Transfer (NST)', summary: 'One image supplies the composition while another contributes texture and color.', delta: 'Try the same composition with textures from different paintings.' }
      },
      {
        id: 'dcgan', year: 2015, date: '2015.11', lane: 'generation', org: 'Radford, Metz & Chintala',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1511.06434',
        zh: { name: 'DCGAN（深度卷积生成对抗网络）', summary: '生成器与判别器都用卷积网络处理图像。', delta: '以手写数字为例，训练中可以观察笔画从模糊到清晰的变化。' },
        en: { name: 'DCGAN', summary: 'Both the generator and the discriminator use convolutional networks.', delta: 'In a handwriting demonstration, watch strokes emerge as training progresses.' }
      },
      {
        id: 'ffn-style', year: 2016, date: '2016.03', lane: 'generation', org: 'Johnson et al.',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/1603.08155',
        zh: { name: 'FFN Style Transfer（前馈风格迁移）', summary: '预先训练一个网络，让不同照片一次通过就能换上同一画风。', delta: '同一画风可以快速应用到整组照片。' },
        en: { name: 'Feed-Forward Style Transfer', summary: 'A trained network applies a particular style to new photos in one pass.', delta: 'A series of photos can share a visual treatment.' }
      },
      {
        id: 'video-style', year: 2016, date: '2016.04', lane: 'time', org: 'Ruder et al.',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/1604.08610',
        zh: { name: 'Video Style Transfer（光流风格视频）', summary: '用光流对齐相邻帧，减少笔触在画面间闪烁。', delta: '物体被遮挡后重新出现，笔触还能接上吗？' },
        en: { name: 'Video Style Transfer', summary: 'Applies optical flow warping and temporal loss to stabilize stylized video.', delta: 'Do brushstrokes stay consistent when an object reappears?' }
      },
      {
        id: 'colmap', year: 2016, date: '2016', lane: 'spatial', org: 'Schönberger et al.',
        key: false, studioWork: false, url: 'https://colmap.github.io/',
        zh: { name: 'COLMAP', summary: '在多张照片中寻找对应点，估算相机位姿和场景结构。', delta: '从稀疏点云出发，可以继续做稠密重建。' },
        en: { name: 'COLMAP', summary: 'Matching features across photos reveals camera poses and scene structure.', delta: 'Dense reconstruction can follow the initial sparse point cloud.' }
      },
      {
        id: 'srgan', year: 2016, date: '2016.09', lane: 'generation', org: 'Ledig et al.',
        key: false, studioWork: true, url: 'https://arxiv.org/abs/1609.04802',
        zh: { name: 'SRGAN（生成式超分辨率）', summary: '结合感知损失与对抗损失，在放大图像时推断高频细节。', delta: '放大后新增的纹理可能与原物不同。' },
        en: { name: 'SRGAN (Super-Resolution)', summary: 'Uses perceptual and adversarial losses to hallucinate crisp textures.', delta: 'The texture added during enlargement may differ from the original.' }
      },
      {
        id: '3d-gan', year: 2016, date: '2016.10', lane: 'spatial', org: 'MIT (Wu et al.)',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/1610.07584',
        zh: { name: '3D-GAN（三维体素生成）', summary: '以三维卷积 GAN 直接生成具有空间占据关系的体素形状。', delta: '可以切开或旋转生成的体块，观察空间关系。' },
        en: { name: '3D-GAN', summary: 'Generates 3D voxelized objects via volumetric convolutional GANs.', delta: 'Slice or rotate a generated form to examine its volume.' }
      },
      {
        id: 'pix2pix', year: 2016, date: '2016.11', lane: 'generation', org: 'UC Berkeley',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1611.07004',
        zh: { name: 'pix2pix（配对图像翻译）', summary: '条件 GAN 学习草图、语义分割图与照片间的配对映射。', delta: '让线稿与色块直接驱动图像合成。' },
        en: { name: 'pix2pix', summary: 'Conditional GAN mapping paired sketches or label maps to photos.', delta: 'Enables direct sketch- and layout-driven image synthesis.' }
      },
      {
        id: 'pointnet', year: 2016, date: '2016.12', lane: 'spatial', org: 'Stanford',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1612.00593',
        zh: { name: 'PointNet（点云深度学习）', summary: '从一组三维点识别形状，输入顺序不影响结果。', delta: '点云可以直接用于物体识别和部件分割。' },
        en: { name: 'PointNet', summary: 'The model recognizes a shape regardless of the order of the input points.', delta: 'The same point set can be used to identify an object and label its parts.' }
      },
      {
        id: 'mask-rcnn', year: 2017, date: '2017.03', lane: 'perception', org: 'He et al. / FAIR',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1703.06870',
        zh: { name: 'Mask R-CNN（实例分割）', summary: '给每个物体描出独立的轮廓。', delta: '两个人牵着手走路，还能单独选中其中一人吗？' },
        en: { name: 'Mask R-CNN', summary: 'The model predicts a mask for each object.', delta: 'Can you select just one of two people holding hands?' }
      },
      {
        id: 'cyclegan', year: 2017, date: '2017.03', lane: 'generation', org: 'UC Berkeley',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/1703.10593',
        zh: { name: 'CycleGAN（无配对图像域转换）', summary: '利用循环一致性损失，无需逐张配对即可学习跨域转译。', delta: '大幅降低建筑立面/画风数据集的收集门槛。' },
        en: { name: 'CycleGAN', summary: 'Unpaired image-to-image translation via cycle-consistency loss.', delta: 'Removes the paired-dataset bottleneck for artistic domain transfer.' }
      },
      {
        // SALT Galata opening date: https://saltonline.org/en/archive-dreaming-refik-anadol-1627
        id: 'archive-dreaming', year: 2017, date: '2017.04', lane: 'generation', org: 'Refik Anadol / SALT Galata',
        key: false, studioWork: false, url: 'https://refikanadol.com/works/archive-dreaming/',
        zh: { name: '《Archive Dreaming》展览开幕', summary: '安纳多尔用机器学习梳理 170 万份档案之间的联系，让文献图像环绕观众。', delta: '当观众停止操作，装置会自行展示档案之间意想不到的联系。' },
        en: { name: 'Archive Dreaming opens at SALT Galata', summary: 'Anadol used machine learning to connect 1.7 million records in an installation that surrounds visitors with images.', delta: 'When visitors stop interacting, the work reveals unexpected connections on its own.' }
      },
      {
        id: 'transformer', year: 2017, date: '2017.06', lane: 'language', org: 'Google',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1706.03762',
        zh: { name: 'Transformer（自注意力架构）', summary: '用全局自注意力替代串行循环，实现大规模并行训练。', delta: '翻译一个词时，模型可以参考句中相距很远的词。' },
        en: { name: 'Transformer', summary: 'Replaces sequential recurrence with parallel global self-attention.', delta: 'A word can draw on distant words in a sentence during translation.' }
      },
      {
        id: 'vqvae', year: 2017, date: '2017.11', lane: 'generation', org: 'DeepMind',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1711.00937',
        zh: { name: 'VQ-VAE（离散视觉码本）', summary: '用一组离散代码表示图像特征。', delta: '把一张图拆成可以重新组合的视觉单元。' },
        en: { name: 'VQ-VAE', summary: 'A set of discrete codes represents image features.', delta: 'An image becomes a sequence of visual units that can be recombined.' }
      },
      {
        id: 'world-models-2018', year: 2018, date: '2018.03', lane: 'world', org: 'Ha & Schmidhuber',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1803.10122',
        zh: { name: 'World Models（潜空间世界模型）', summary: '先压缩画面，再预测行动之后的变化。', delta: '研究者在模型模拟的环境中训练控制器，再回到游戏测试。' },
        en: { name: 'World Models', summary: 'A network compresses the view and predicts how it changes after an action.', delta: 'The team trained a controller inside a learned environment and tested it in the game.' }
      },
      {
        id: 'megadepth-depth', year: 2018, date: '2018.06', lane: 'perception', org: 'Li & Snavely',
        key: false, studioWork: true, url: 'https://www.cs.cornell.edu/projects/megadepth/',
        zh: { name: 'MegaDepth（单目深度估计）', summary: '用网络照片重建的深度数据训练模型估计单图远近。', delta: '做浮雕时可以参考前后关系，尺寸仍需测量。' },
        en: { name: 'MegaDepth', summary: 'Depth data derived from online photo collections trains a single-image depth estimator.', delta: 'Relative depth helps with relief work. Dimensions still need measuring.' }
      },
      {
        id: 'biggan', year: 2018, date: '2018.09', lane: 'generation', org: 'Brock et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1809.11096',
        zh: { name: 'BigGAN（高分辨率生成）', summary: '团队分阶段验证了 128、256 和 512 像素的正方形图像生成。', delta: '当边长翻倍时，同一层要保存多少个数？' },
        en: { name: 'BigGAN', summary: 'The team trained models at 128, 256 and 512 pixels square.', delta: 'If the side length doubles, how many values must the same layer store?' }
      },
      {
        id: 'stylegan', year: 2018, date: '2018.12', lane: 'generation', org: 'NVIDIA',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1812.04948',
        zh: { name: 'StyleGAN（分层潜空间风格调制）', summary: '分层控制人像的姿态、发型与细部纹理。', delta: '交换不同层的风格，观察脸型和发色各自怎样变化。' },
        en: { name: 'StyleGAN', summary: 'Layered controls influence pose, hairstyle and surface texture.', delta: 'Swap styles at different layers and compare face shape and hair color.' }
      },
      {
        id: 'deepsdf', year: 2019, date: '2019.01', lane: 'spatial', org: 'Park et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1901.05103',
        zh: { name: 'DeepSDF / 神经隐式几何', summary: '用神经网络表达连续符号距离场，摆脱固定分辨率体素限制。', delta: '物体表面对应符号距离为零的位置。' },
        en: { name: 'DeepSDF / Neural Implicit Geometry', summary: 'Represents 3D surfaces as continuous signed distance functions.', delta: 'The surface lies where the signed distance reaches zero.' }
      },
      {
        id: 'muzero', year: 2019, date: '2019.11', lane: 'world', org: 'Schrittwieser et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1911.08265',
        zh: { name: 'MuZero（规划）', summary: '学习预测动作的回报与局面价值，再搜索后续走法。', delta: '规划可以只保留影响决策的环境信息。' },
        en: { name: 'MuZero', summary: 'A learned model predicts rewards and values to guide a search over moves.', delta: 'Planning can focus on details that affect decisions.' }
      },
      {
        id: 'muzero-dreamer', year: 2019, date: '2019.12', lane: 'world', org: 'Hafner et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1912.01603',
        zh: { name: 'Dreamer（想象中的行动）', summary: '学习动作怎样改变场景的内部表示。', delta: '智能体可以在预测的轨迹里练习行动。' },
        en: { name: 'Dreamer', summary: 'The model learns how actions change a representation of the scene.', delta: 'An agent can practice on imagined trajectories.' }
      },
      {
        id: 'nerf', year: 2020, date: '2020.03', lane: 'spatial', org: 'Mildenhall et al.',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/2003.08934',
        zh: { name: 'NeRF（神经辐射场）', summary: '学习空间位置与视角到密度/颜色的连续映射并体渲染新视角。', delta: '多角度照片可以合成相机从未拍过的视角。' },
        en: { name: 'NeRF (Neural Radiance Fields)', summary: 'Models scenes as continuous 5D radiance fields via volume rendering.', delta: 'A collection of photos can yield views between camera positions.' }
      },
      {
        id: 'gpt3', year: 2020, date: '2020.05', lane: 'language', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2005.14165',
        zh: { name: 'GPT-3（少样本学习）', summary: '模型可以参考提示中提供的少量例子来完成新任务。', delta: '给出几条示例，就能让模型仿照格式续写。' },
        en: { name: 'GPT-3', summary: 'The language model can use a handful of examples in a prompt to perform a new task.', delta: 'A few examples can establish a format for the next response.' }
      },
      {
        id: 'ddpm', year: 2020, date: '2020.06', lane: 'generation', org: 'Ho et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2006.11239',
        zh: { name: 'DDPM（去噪扩散概率模型）', summary: '模型学习预测图像中的噪声。', delta: '从一张噪点图开始，逐步去噪，图像就会浮现。' },
        en: { name: 'DDPM (Denoising Diffusion)', summary: 'A network learns to predict noise added to images.', delta: 'Starting with random noise, repeated denoising brings out an image.' }
      },
      {
        id: 'vit', year: 2020, date: '2020.10', lane: 'perception', org: 'Google',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2010.11929',
        zh: { name: 'ViT（视觉 Transformer）', summary: '把图像切分为 Patch Token 送入标准 Transformer 编码。', delta: '图块之间可以交换信息，用于识别整幅画面。' },
        en: { name: 'ViT (Vision Transformer)', summary: 'Tokenizes image patches for standard Transformer attention.', delta: 'Patches share information to classify a whole image.' }
      },
      {
        id: 'clip', year: 2021, date: '2021.01', lane: 'language', org: 'OpenAI',
        key: true, studioWork: true, url: 'https://openai.com/index/clip/',
        zh: { name: 'CLIP（图文匹配）', summary: '模型通过图文配对学习判断一段文字与一张图的匹配程度。', delta: '可用一句描述给候选图像排序。' },
        en: { name: 'CLIP', summary: 'The model learns how closely an image matches a description.', delta: 'One description can rank a set of candidate images.' }
      },
      {
        id: 'lora', year: 2021, date: '2021.06', lane: 'language', org: 'Hu et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2106.09685',
        zh: { name: 'LoRA（低秩适配）', summary: '保留语言模型原有权重，训练一小组附加参数。', delta: '不同任务可以共用原模型，分别保存调整量。' },
        en: { name: 'LoRA', summary: 'LoRA adapts a language model by training small updates while keeping the original weights fixed.', delta: 'Several tasks can share a model and keep separate updates.' }
      },
      {
        id: 'vqgan-clip', year: 2021, date: '2021.08', lane: 'generation', org: 'K. Crowson / Community',
        key: false, studioWork: true, url: 'https://joaorafaelm.github.io/notebook/vqgan/clip/2021/08/14/vqgan-and-clip.html',
        zh: { name: 'VQGAN + CLIP（社区教程）', summary: '让 CLIP 给图文匹配打分，根据分数逐步调整 VQGAN 生成的图像。', delta: '改变词语，观察画面中哪些形状逐渐浮现。' },
        en: { name: 'VQGAN + CLIP tutorial', summary: 'CLIP scores how well an image matches a prompt, guiding changes to the VQGAN output.', delta: 'Change a word and watch which forms emerge.' }
      },
      {
        id: 'ldm', year: 2021, date: '2021.12', lane: 'generation', org: 'CompVis (Rombach et al.)',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2112.10752',
        zh: { name: 'Latent Diffusion（潜空间扩散 LDM）', summary: '在图像压缩后的表示中去噪，并用交叉注意力引入文字等条件。', delta: '在压缩空间处理图像可以节省计算量。' },
        en: { name: 'Latent Diffusion (LDM)', summary: 'The model denoises a compressed image representation and can use text for guidance.', delta: 'Working in a compressed space reduces computation.' }
      },
      {
        id: 'instant-ngp', year: 2022, date: '2022.01', lane: 'spatial', org: 'NVIDIA',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/2201.05989',
        zh: { name: 'Instant-NGP（多分辨率哈希编码 NeRF）', summary: '用多分辨率哈希表加快神经场景的训练与显示。', delta: '更快的预览便于检查还需要补拍哪些角度。' },
        en: { name: 'Instant-NGP', summary: 'A multiresolution hash table speeds up training and rendering.', delta: 'Faster previews help identify missing camera angles.' }
      },
      {
        id: 'dalle-2', year: 2022, date: '2022.04', lane: 'generation', org: 'Ramesh et al. / OpenAI',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2204.06125',
        zh: { name: 'DALL·E 2', summary: '先从文字预测 CLIP 图像特征，再用扩散模型生成图像。', delta: '同一句描述可以生成构图不同的卧室。' },
        en: { name: 'DALL·E 2', summary: 'A prior predicts a CLIP image embedding from text. A diffusion decoder generates the image.', delta: 'One bedroom description can yield different layouts.' }
      },
      {
        id: 'chatgpt-flamingo', year: 2022, date: '2022.04', lane: 'language', org: 'DeepMind',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2204.14198',
        zh: { name: 'Flamingo（图文示例学习）', summary: '在同一段输入里交替提供图片与文字。', delta: '先示范几条图注，再为新图配文。' },
        en: { name: 'Flamingo', summary: 'Interleaved images and text give a model examples of a task.', delta: 'Show a few captioned images, then ask for a new caption.' }
      },
      {
        id: 'stable-diffusion', year: 2022, date: '2022.08', lane: 'generation', org: 'Stability AI / CompVis',
        key: true, studioWork: false, url: 'https://stability.ai/news/stable-diffusion-public-release',
        zh: { name: 'Stable Diffusion', summary: '团队发布文生图模型权重，支持在本地生成图像。', delta: '固定构图描述，比较不同随机种子的版本。' },
        en: { name: 'Stable Diffusion', summary: 'The team released weights for running text-to-image generation locally.', delta: 'Keep the prompt fixed and compare different seeds.' }
      },
      {
        id: 'dreamfusion', year: 2022, date: '2022.09', lane: 'spatial', org: 'Google',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2209.14988',
        zh: { name: 'DreamFusion（文本生成 3D）', summary: '用二维扩散模型评价从不同视角看到的画面，逐步调整三维形体。', delta: '无需多视角真图，仅凭文本即可合成三维物体。' },
        en: { name: 'DreamFusion', summary: 'A 2D diffusion model guides adjustments to a 3D object seen from many angles.', delta: 'Enables text-to-3D generation without multi-view ground truth.' }
      },
      {
        // Paper submitted on 5 October: https://arxiv.org/abs/2210.02303
        id: 'imagen-video', year: 2022, date: '2022.10', lane: 'time', org: 'Google Research',
        key: false, studioWork: false, url: 'https://imagen.research.google/video/',
        zh: { name: 'Imagen Video（文字生成视频）', summary: '模型根据文字先生成低分辨率短片，再逐步增加帧数和画面细节。', delta: '观察从书页长出的嫩芽。它们在哪一帧开始像字母？' },
        en: { name: 'Imagen Video', summary: 'A text prompt guides a low-resolution clip. Further models add frames and fine detail.', delta: 'Watch the sprouts emerge from the book. When do they start to look like letters?' }
      },
      {
        id: 'flow-matching', year: 2022, date: '2022.10', lane: 'generation', org: 'Lipman et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2210.02747',
        zh: { name: 'Flow Matching（流匹配）', summary: '学习样本沿一条路径移动的速度场。', delta: '不同路径都可以把噪声变为图像。' },
        en: { name: 'Flow Matching', summary: 'The model learns a velocity field along a path between distributions.', delta: 'Different paths can carry noise into images.' }
      },
      {
        id: 'moma-unsupervised', year: 2022, date: '2022.11', lane: 'generation', org: 'Refik Anadol / MoMA',
        key: true, studioWork: false, url: 'https://www.moma.org/calendar/exhibitions/5535',
        zh: { name: '《Unsupervised》', summary: '安纳多尔用纽约现代艺术博物馆公开的馆藏数据训练模型，在大厅展出实时变化的影像。', delta: '屏幕尺度与观众停留的时间如何改变观看体验？' },
        en: { name: 'Unsupervised', summary: 'Anadol trained a model on public MoMA collection data for a real-time moving image installation in the lobby.', delta: 'How do screen size and time spent watching change the experience?' }
      },
      {
        id: 'chatgpt', year: 2022, date: '2022.11', lane: 'language', org: 'OpenAI',
        key: false, studioWork: false, url: 'https://openai.com/index/chatgpt/',
        zh: { name: 'ChatGPT（对话）', summary: '用户可以在同一段对话里追问和修正要求。', delta: '可以分几轮修改一段展览说明。' },
        en: { name: 'ChatGPT', summary: 'Users can ask follow-up questions and revise a request in a conversation.', delta: 'Revise an exhibition label over several turns.' }
      },
      {
        id: 'dit-flow', year: 2022, date: '2022.12', lane: 'generation', org: 'Peebles & Xie',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2212.09748',
        zh: { name: 'DiT（扩散 Transformer）', summary: '使用 Transformer 处理压缩图像的各个图块。', delta: '论文比较了模型规模和图块大小对生成质量的影响。' },
        en: { name: 'DiT', summary: 'A Transformer processes patches of a compressed image during diffusion.', delta: 'The authors test how model size and patch size affect image quality.' }
      },
      {
        id: 'lora-sd', year: 2023, date: '2023.01', lane: 'generation', org: 'Hugging Face',
        key: false, studioWork: false, url: 'https://huggingface.co/blog/lora',
        zh: { name: 'LoRA 与 Stable Diffusion', summary: '在图像扩散模型上训练一个小型适配器。', delta: '换用不同的适配器，比较同一构图中的线条和用色。' },
        en: { name: 'LoRA for Stable Diffusion', summary: 'A small adapter tunes a diffusion model.', delta: 'Swap adapters to compare line and color choices in a composition.' }
      },
      {
        id: 'controlnet-lora', year: 2023, date: '2023.02', lane: 'generation', org: 'Zhang, Rao & Agrawala',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2302.05543',
        zh: { name: 'ControlNet（构图控制）', summary: '用边缘、深度或姿态等信息约束扩散模型。', delta: '沿用同一张线稿，更换光照和材料描述。' },
        en: { name: 'ControlNet', summary: 'Edges, depth or poses guide a diffusion model.', delta: 'Keep one outline and change the lighting and materials in the prompt.' }
      },
      {
        id: 'sam', year: 2023, date: '2023.04', lane: 'perception', org: 'Meta',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2304.02643',
        zh: { name: 'SAM（交互分割）', summary: '用点或方框提示模型选出图中物体。', delta: '检查边缘和镂空处，必要时补点修正。' },
        en: { name: 'SAM (Segment Anything)', summary: 'A point or box prompts a model to mask an object.', delta: 'Inspect edges and openings, then add points to refine the mask.' }
      },
      {
        // Public announcement: https://www.thepaper.cn/newsDetail_forward_22806977
        id: 'cai', year: 2023, date: '2023.04', lane: 'generation', org: 'Cai Guo-Qiang / Cai Studio',
        key: false, studioWork: false, url: 'https://caiguoqiang.com/projects/projects-2023/',
        zh: { name: '蔡国强公布 cAI™ 艺术计划', summary: '蔡国强与工作室用自己的作品、著述和档案训练模型，和它一起构思新作。', delta: '看《月亮上的画布》的构思过程。镜中的地球是谁先加上去的？' },
        en: { name: 'Cai Guo-Qiang presents cAI™', summary: 'Cai and his studio trained a model on his artworks, writings and archives to explore new ideas with it.', delta: 'In the studies for Canvas on the Moon, who first added the reflection of Earth?' }
      },
      {
        id: 'rt2-vla', year: 2023, date: '2023.07', lane: 'world', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2307.15818',
        zh: { name: 'RT-2（视觉语言动作模型 VLA）', summary: '将机器人动作直接编码为 Token，与互联网多模态知识共同训练。', delta: '把自然语言指令转成机器人的抓取或放置动作。' },
        en: { name: 'RT-2 (VLA)', summary: 'Encodes robot actions as tokens trained jointly with web VLM data.', delta: 'The model can translate instructions into pick-and-place actions.' }
      },
      {
        id: '3dgs', year: 2023, date: '2023.08', lane: 'spatial', org: 'Kerbl et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2308.04079',
        zh: { name: '3D Gaussian Splatting（3DGS）', summary: '用三维高斯表示场景，快速渲染新视角。', delta: '绕过前景时，注意背景被遮住的部分怎样显露。' },
        en: { name: '3D Gaussian Splatting (3DGS)', summary: 'A collection of 3D Gaussians represents a scene for fast novel-view rendering.', delta: 'Move around a foreground object and watch the background appear.' }
      },
      {
        id: 'gpt4v', year: 2023, date: '2023.09', lane: 'language', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/gpt-4v-system-card/',
        zh: { name: 'GPT-4V（图文输入）', summary: '模型能针对文字和图像输入给出文字回答。', delta: '请它描述构图，再对照原图检查遗漏。' },
        en: { name: 'GPT-4V', summary: 'The model answers in text about images and written prompts.', delta: 'Ask for a description of the composition and check what it missed.' }
      },
      {
        id: 'lrm-dust3r', year: 2023, date: '2023.11', lane: 'spatial', org: 'Hong et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2311.04400',
        zh: { name: 'LRM（单图生成三维）', summary: '从单张图像预测物体的三维辐射场。', delta: '换个角度，检查模型补出的背面。' },
        en: { name: 'LRM', summary: 'A single image guides the prediction of a 3D radiance field.', delta: 'Change the viewpoint to inspect the inferred back.' }
      },
      {
        id: 'dust3r', year: 2023, date: '2023.12', lane: 'spatial', org: 'Wang et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2312.14132',
        zh: { name: 'DUSt3R（双图重建）', summary: '从一对照片预测同一坐标系下的三维点。', delta: '试着找出在两张照片里都能看到的物体。' },
        en: { name: 'DUSt3R', summary: 'A pair of photos yields 3D points in a shared coordinate system.', delta: 'Which objects appear in both photos?' }
      },
      {
        id: 'depth-anything', year: 2024, date: '2024.01', lane: 'perception', org: 'Yang et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2401.10891',
        zh: { name: 'Depth Anything（单图深度）', summary: '用大量未标注图像改善单图深度估计。', delta: '看看画面边缘的树枝有没有被分到背景里。' },
        en: { name: 'Depth Anything', summary: 'Unlabeled images help train a single-image depth estimator.', delta: 'Check if the estimator pushes fine branches into the background.' }
      },
      {
        id: 'sora', year: 2024, date: '2024.02', lane: 'time', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/video-generation-models-as-world-simulators/',
        zh: { name: 'Sora（研究演示）', summary: '扩散模型处理跨越空间与时间的图块，生成视频。', delta: '检查物体被遮挡后是否仍保持原样。' },
        en: { name: 'Sora research preview', summary: 'A diffusion model generates video using patches across space and time.', delta: 'Check if an object stays consistent after it goes out of sight.' }
      },
      {
        id: 'v-jepa', year: 2024, date: '2024.02', lane: 'world', org: 'Bardes et al. / Meta',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2404.08471',
        zh: { name: 'V-JEPA', summary: '遮住视频里的一块区域，用周围的画面预测这一区域的特征。', delta: '预测的目标是特征，训练时无需逐像素还原视频。' },
        en: { name: 'V-JEPA', summary: 'Visible video regions help predict the features of hidden regions.', delta: 'Training targets features without requiring a pixel-by-pixel reconstruction.' }
      },
      {
        id: 'genie-1-3', year: 2024, date: '2024.02', lane: 'world', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2402.15391',
        zh: { name: 'Genie（交互环境）', summary: '从没有操作标签的视频学习动作与画面变化。', delta: '同一幅起始画面可沿不同操作继续变化。' },
        en: { name: 'Genie', summary: 'The model learns possible actions from videos without action labels.', delta: 'Different actions can take a starting frame in different directions.' }
      },
      {
        id: 'triposr', year: 2024, date: '2024.03', lane: 'spatial', org: 'Tochilkin et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2403.02151',
        zh: { name: 'TripoSR（单图生成网格）', summary: '根据一张物体图像生成三维网格。', delta: '根据椅子正面推测背面的细节，再看模型怎么处理。' },
        en: { name: 'TripoSR', summary: 'The model generates a 3D mesh from one image.', delta: 'Sketch the back of the chair before inspecting the model output.' }
      },
      {
        id: 'gemini15', year: 2024, date: '2024.03', lane: 'language', org: 'Google DeepMind',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2403.05530',
        zh: { name: 'Gemini 1.5（技术报告）', summary: '研究长上下文中的视频、音频和文本理解。', delta: '一部影片中，哪些镜头反复出现同一件道具？' },
        en: { name: 'Gemini 1.5 technical report', summary: 'The report studies long sequences of video, audio and text.', delta: 'Which shots in a film feature the same prop?' }
      },
      {
        id: 'gpt4o-gemini15', year: 2024, date: '2024.05', lane: 'language', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/hello-gpt-4o/',
        zh: { name: 'GPT-4o（多模态交互）', summary: '同一模型处理文字、声音和图像等输入。', delta: '可以一边展示画稿，一边用语音提问。' },
        en: { name: 'GPT-4o', summary: 'A single model handles text, audio and visual inputs.', delta: 'Show a sketch and ask a question aloud.' }
      },
      {
        id: 'diffusion-forcing', year: 2024, date: '2024.07', lane: 'time', org: 'MIT et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2407.01392',
        zh: { name: 'Diffusion Forcing（因果流式扩散）', summary: '为不同时间步分配独立噪声水平，结合自回归因果预测与扩散去噪。', delta: '可以逐段预测更长的序列，留意误差如何累积。' },
        en: { name: 'Diffusion Forcing', summary: 'Combines autoregressive causal rollouts with per-token diffusion denoising.', delta: 'Longer sequences can be predicted in stages. Watch for accumulating errors.' }
      },
      {
        id: 'sam2', year: 2024, date: '2024.08', lane: 'perception', org: 'Meta',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2408.00714',
        zh: { name: 'SAM 2（视频分割）', summary: '把物体选区沿着视频传播。', delta: '镜头切换或遮挡后还选得准吗？' },
        en: { name: 'SAM 2', summary: 'The model propagates an object mask through video frames.', delta: 'Does the mask survive cuts and occlusion?' }
      },
      {
        id: 'trellis', year: 2024, date: '2024.12', lane: 'spatial', org: 'Xiang et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2412.01506',
        zh: { name: 'TRELLIS', summary: '同一份三维表示可以解码成网格、三维高斯或辐射场。', delta: '要修改轮廓或展示表面质感，你会选择哪种形式？' },
        en: { name: 'TRELLIS', summary: 'One 3D representation can be decoded as a mesh, 3D Gaussians or a radiance field.', delta: 'Which output suits reshaping a silhouette or showing surface detail?' }
      },
      {
        id: 'cosmos-1-3', year: 2025, date: '2025.01', lane: 'world', org: 'NVIDIA',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2501.03575',
        zh: { name: 'Cosmos（世界模型平台）', summary: '团队用视频生成模型模拟物理场景。', delta: '设计无人车场景时，可以比较不同天气下的能见度。' },
        en: { name: 'Cosmos', summary: 'The platform uses video generation to simulate physical scenes.', delta: 'Compare visibility in simulated driving scenes under different weather conditions.' }
      },
      {
        id: 'vggt', year: 2025, date: '2025.03', lane: 'spatial', org: 'Oxford / Meta',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2503.11651',
        zh: { name: 'VGGT（视觉几何基础模型）', summary: '预测相机参数、深度和三维点图，跟踪同一点在各张照片里的二维位置。', delta: '检查照片里的同一个点如何在多个视角中对应。' },
        en: { name: 'VGGT', summary: 'Predicts camera parameters, depth and 3D point maps, and tracks matching 2D points across views.', delta: 'Follow the same point across several views of a scene.' }
      },
      {
        id: 'gpt-image-native', year: 2025, date: '2025.03', lane: 'generation', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/introducing-4o-image-generation/',
        zh: { name: 'GPT-4o 图像生成', summary: '在对话中生成图像，继续用文字描述修改要求。', delta: '每次只改一处，检查其他细节是否也发生了变化。' },
        en: { name: 'GPT-4o image generation', summary: 'Generate an image in a conversation and request revisions in later turns.', delta: 'Request one change at a time and check what else moved.' }
      },
      {
        id: 'v-jepa-2', year: 2025, date: '2025.06', lane: 'world', org: 'Assran et al. / Meta',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2506.09985',
        zh: { name: 'V-JEPA 2', summary: '先看大量视频，再用机器人操作记录学习动作对场景的影响。', delta: '给定机械臂的动作，模型可以预测接下来场景特征的变化。' },
        en: { name: 'V-JEPA 2', summary: 'Video pretraining precedes action-conditioned learning on robot trajectories.', delta: 'Given a robot arm movement, the model can predict how scene features will change.' }
      },
      {
        id: 'genie3', year: 2025, date: '2025.08', lane: 'world', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/',
        zh: { name: 'Genie 3（交互漫游）', summary: '研究演示中，用户可在文字生成的环境里实时改变行进方向。', delta: '走过拐角再折返，看看之前的物体还在不在。' },
        en: { name: 'Genie 3', summary: 'Users navigate a world generated from text in this research demo.', delta: 'Turn a corner and return. Which objects are still there?' }
      },
      {
        id: 'qwen-image-edit', year: 2025, date: '2025.08', lane: 'generation', org: 'Qwen Team / Alibaba',
        key: true, studioWork: false, url: 'https://huggingface.co/Qwen/Qwen-Image-Edit',
        zh: { name: 'Qwen-Image-Edit（图像编辑）', summary: '根据文字要求修改画面，也可以替换图中的中英文文字。', delta: '修改海报标题后，检查字形、字间距和背景。' },
        en: { name: 'Qwen-Image-Edit', summary: 'Instructions can change the image or replace Chinese and English lettering within it.', delta: 'After changing a poster title, inspect the letterforms, spacing and background.' }
      },
      {
        id: 'dreamer4', year: 2025, date: '2025.09', lane: 'world', org: 'Hafner, Yan & Lillicrap',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2509.24527',
        zh: { name: 'Dreamer 4（模拟练习）', summary: '从视频学习环境变化，让智能体在模拟的游戏世界中练习。', delta: '回到实际游戏测试，才能知道练习效果。' },
        en: { name: 'Dreamer 4', summary: 'An agent practices in a game world learned from videos.', delta: 'Test the agent in the game to see which skills transfer.' }
      },
      {
        id: 'marble-atlas', year: 2025, date: '2025.11', lane: 'spatial', org: 'World Labs',
        key: true, studioWork: false, url: 'https://worldlabs.ai/blog/marble-world-model',
        zh: { name: 'Marble（可漫游场景）', summary: '根据文字、图片或视频生成可探索的三维环境。', delta: '先摆好场景，再尝试不同的机位和取景。' },
        en: { name: 'Marble', summary: 'Text, images or video can guide the creation of a navigable 3D environment.', delta: 'Try different camera positions and framings in the same scene.' }
      },
      {
        id: 'lingbot-happyoyster', year: 2026, date: '2026.01', lane: 'world', org: 'Robbyant',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2601.20540',
        zh: { name: 'LingBot-World（初版）', summary: '团队发布了可交互的视频世界模型和代码。', delta: '改变镜头方向，观察空间遮挡和远处景物的变化。' },
        en: { name: 'LingBot-World', summary: 'The team released an interactive video world model and code.', delta: 'Steer the camera and watch occlusions and distant scenery change.' }
      },
      {
        id: 'leworldmodel', year: 2026, date: '2026.03', lane: 'world', org: 'Maes et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2603.19312',
        zh: { name: 'LeWorldModel（特征预测）', summary: '用像素图像端到端训练预测模型。', delta: '模型学习下一时刻的场景特征，可用于规划。' },
        en: { name: 'LeWorldModel', summary: 'The authors train a predictive model directly from pixels.', delta: 'Predicted scene features can guide planning.' }
      },
      {
        id: 'happyoyster', year: 2026, date: '2026.04', lane: 'world', org: 'Alibaba',
        key: false, studioWork: false, url: 'https://www.alibabacloud.com/blog/alibaba-launches-happyoyster-a-world-model-product-for-real-time-immersive-creation-and-interaction_603048',
        zh: { name: 'HappyOyster（漫游和导演模式）', summary: '用户可在场景中漫游，也可以在视频生成时调整情节。', delta: '比较控制视角和安排事件各自能改变什么。' },
        en: { name: 'HappyOyster', summary: 'Users can explore a scene or direct the action as video unfolds.', delta: 'Compare steering the camera with directing an event.' }
      },
      {
        id: 'cosmos3', year: 2026, date: '2026.05', lane: 'world', org: 'NVIDIA',
        key: false, studioWork: false, url: 'https://nvidianews.nvidia.com/news/nvidia-launches-cosmos-3-the-open-frontier-foundation-model-for-physical-ai',
        zh: { name: 'Cosmos 3（动作预测）', summary: '发布演示把视觉推理、场景生成和动作预测放进同一系统。', delta: '模拟里的动作能在真实空间里完成吗？' },
        en: { name: 'Cosmos 3', summary: 'NVIDIA presented a system combining visual reasoning, world generation and action prediction.', delta: 'Could a physical robot perform the simulated action?' }
      },
      {
        id: 'lingbot-world-2', year: 2026, date: '2026.07', lane: 'world', org: 'Gao et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2607.07534',
        zh: { name: 'LingBot-World 2.0', summary: '加入了更多角色动作和文字触发的场景事件。', delta: '改变一个事件，检查角色和背景能否保持连贯。' },
        en: { name: 'LingBot-World 2.0', summary: 'The follow-up model supports more actions and text-driven events.', delta: 'Change one event and check continuity in the character and setting.' }
      },
      {
        id: 'astra-blender', year: 2026, date: '2026.09', lane: 'spatial', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://developers.openai.com/blog/architectural-visualization-with-astra',
        zh: { name: 'GPT-6 Astra 与 Blender', summary: 'Astra 在 Codex 中编写脚本，调用 Blender 建模并查看渲染结果。', delta: '把客厅改得更有生活气息，你会动灯光、材质还是道具？' },
        en: { name: 'GPT-6 Astra and Blender', summary: 'Astra scripts an editable Blender scene in Codex and inspects the renders.', delta: 'What makes a living room feel occupied? Try lighting, materials or props.' }
      },
      {
        id: 'atlas', year: 2026, date: '2026.09', lane: 'spatial', org: 'World Labs',
        key: false, studioWork: false, url: 'https://worldlabs.ai/blog/atlas',
        zh: { name: 'Atlas（场景重建与生成）', summary: '模型既能重建输入图像中的空间，也能补出未知视角。', delta: '给画面标出哪些区域有照片依据，哪些来自推测。' },
        en: { name: 'Atlas', summary: 'The model reconstructs scenes and generates unseen views.', delta: 'Mark which regions have photographic evidence and which are inferred.' }
      },
      {
        id: 'hybrid-programmable', year: 2026, date: '2026.09', lane: 'world', org: 'Huang et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2609.10540',
        zh: { name: '可编程世界模型', summary: '程序记录物体状态和变化规则，生成模型负责画面。', delta: '拿走一件道具后切换场景，再回来检查道具是否仍然缺席。' },
        en: { name: 'Programmable World Model', summary: 'Programs track objects and rules while a generative model creates the visuals.', delta: 'Remove a prop, leave the scene and return. Is it still gone?' }
      },
      {
        id: 'matrix-game-4', year: 2026, date: '2026.10', lane: 'world', org: 'Zhang et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2610.27999',
        zh: { name: 'Matrix-Game 4.0', summary: '游戏引擎执行规则，视频模型根据简化的场景画面生成细节。', delta: '比较引擎中的物体位置与最终显示的位置。' },
        en: { name: 'Matrix-Game 4.0', summary: 'A game engine runs the rules and a video model adds detail to simplified renders.', delta: 'Compare object positions in the engine and the generated view.' }
      },
      {
        id: 'genie4', year: 2026, date: '2026.10', lane: 'world', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/',
        zh: { name: 'Genie 4（研究预览）', summary: 'Google DeepMind 展示了带声音的交互世界模拟。', delta: '镜头移动时，声音与可见动作是否同步？' },
        en: { name: 'Genie 4 research preview', summary: 'Google DeepMind demonstrated interactive world simulation with sound.', delta: 'Does the sound stay in sync with visible actions as the camera moves?' }
      }
    ]
  };
})();
