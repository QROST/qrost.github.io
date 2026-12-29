(function () {
  'use strict';

  window.AI_ART_PRESO_TIMELINE = {
    lanes: [
      { id: 'perception', zh: '感知', en: 'Perception', color: 'var(--lane-perception)' },
      { id: 'generation', zh: '生成', en: 'Generation', color: 'var(--lane-generation)' },
      { id: 'language', zh: '语言', en: 'Language', color: 'var(--lane-language)' },
      { id: 'sound', zh: '声音', en: 'Audio', color: 'var(--lane-sound)' },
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
        id: 'ebm-framework', year: 2006, date: '2006', lane: 'generation', org: 'LeCun et al.',
        key: true, studioWork: false, url: 'https://yann.lecun.org/exdb/publis/pdf/lecun-06.pdf',
        zh: { name: 'EBM（能量模型）', summary: '给同一张照片配几句说明。模型给每一对图文打一个能量值，越匹配，能量越低。', delta: '2006 年的教程总结了这种方法。第 33 页把它用到图像生成，沿能量降低的方向一点点改图。' },
        en: { name: 'Energy-based models (EBM)', summary: 'Pair a photograph with several captions. The model assigns lower energy to pairs that fit better.', delta: 'A 2006 tutorial surveys this idea. On P33 a sampler uses the direction of decreasing energy to change an image.' }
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
        zh: { name: '扩散概率模型', summary: '给图像逐步加噪，再训练模型学会反向走每一步。', delta: '生成时从噪声出发，逐步形成图像。' },
        en: { name: 'Diffusion Probabilistic Models', summary: 'The model learns to reverse each step of a process that gradually adds noise to images.', delta: 'Sampling starts with noise and gradually produces an image.' }
      },
      {
        id: 'flownet', year: 2015, date: '2015.04', lane: 'time', org: 'Dosovitskiy et al.',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/1504.06852',
        zh: { name: 'FlowNet（深度光流估计）', summary: '给卷积网络两帧画面，估计每个像素往哪儿移、移了多远。', delta: '第 25 页可以跟着门框看位移。第 17 页的变体插帧用的是另一种光流算法 DIS。' },
        en: { name: 'FlowNet', summary: 'A convolutional network takes two frames and estimates the direction and distance each pixel moves.', delta: 'Follow the doorway on P25. The interpolation on P17 uses a different optical flow algorithm, DIS.' }
      },
      {
        id: 'unet', year: 2015, date: '2015.05', lane: 'perception', org: 'Ronneberger, Fischer & Brox',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1505.04597',
        zh: { name: 'U-Net（图像分割网络）', summary: '先缩小画面看整体，再逐层放大，把前面保留的边缘细节接回来。最早用来勾出显微照片里的细胞。', delta: 'DDPM 和 Stable Diffusion 1.5 用类似的结构预测噪声。图书馆实验把摄影 LoRA 训练在这部分网络上。' },
        en: { name: 'U-Net (image segmentation)', summary: 'The network reduces resolution to see the whole image, then restores detail through connections to earlier layers. It first traced cells in microscope images.', delta: 'DDPM and Stable Diffusion 1.5 use related networks to predict noise. The library study trained a photography LoRA on that part of the model.' },
        aliases: ['U-Net','UNet','U Net','跳跃连接','skip connections','语义分割','去噪网络']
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
        zh: { name: 'FFN Style Transfer（前馈风格迁移）', summary: '预先训练一个前馈网络，让不同照片一次通过就能换上同一画风。', delta: '换一张照片只需跑一遍网络。把视频拆开逐帧处理，笔触仍可能闪烁。' },
        en: { name: 'Feed-Forward Style Transfer', summary: 'A trained network applies a particular style to new photos in one pass.', delta: 'Each image takes one pass, but applying the network independently to video frames can still cause flicker.' }
      },
      {
        id: 'video-style', year: 2016, date: '2016.04', lane: 'time', org: 'Ruder et al.',
        key: true, studioWork: true, url: 'https://arxiv.org/abs/1604.08610',
        zh: { name: '视频风格迁移（光流对齐）', summary: '用光流对齐相邻帧，减少笔触在画面间闪烁。', delta: '2016 年的实验使用 DeepFlow 和 EpicFlow。物体被挡住再出现时，笔触还能接上吗？' },
        en: { name: 'Video Style Transfer', summary: 'Applies optical flow warping and temporal loss to stabilize stylized video.', delta: 'The 2016 experiments used DeepFlow and EpicFlow. Do strokes stay consistent when an object reappears?' }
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
        id: 'flownet-2', year: 2016, date: '2016.12', lane: 'time', org: 'Ilg et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1612.01925',
        zh: { name: 'FlowNet 2.0（逐步修正光流）', summary: '先估计门框移了多远，把两帧对齐。下一个网络再看哪里没对上，修正位移。', delta: 'Ruder 团队用它计算视频光流，给后续的前馈网络提供笔触移动的依据。' },
        en: { name: 'FlowNet 2.0 (refining motion)', summary: 'Estimate how far the door moved and align the frames. The next network uses the remaining differences to refine the motion.', delta: 'Ruder and colleagues used it to estimate flow for their feed-forward video stylization experiments.' }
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
        id: 'sketch-rnn', year: 2017, date: '2017.04', lane: 'generation', org: 'Ha & Eck',
        key: false, studioWork: true, url: 'https://arxiv.org/abs/1704.03477',
        zh: { name: 'Sketch-RNN（笔画续写）', summary: '循环神经网络根据已有的笔迹，预测笔尖往哪里走、何时抬笔。', delta: '2019 年的画鸟试验里，同一条起笔线接出了九种画法。' },
        en: { name: 'Sketch-RNN', summary: 'A recurrent neural network predicts where to move the pen next and when to lift it.', delta: 'In our 2019 study, the same starting line led to nine different birds.' }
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
        zh: { name: 'Transformer（自注意力架构）', summary: '注意力让不同位置交换信息，前馈网络（FFN）再用同一套规则分别处理各个位置。', delta: '翻译一个词时，模型可以参考句中相距很远的词。' },
        en: { name: 'Transformer', summary: 'Attention exchanges information between positions. A feed-forward network (FFN) applies the same transformation to each position separately.', delta: 'A word can draw on distant words in a sentence during translation.' }
      },
      {
        id: 'fast-video-style', year: 2017, date: '2017.08', lane: 'time', org: 'Ruder, Dosovitskiy & Brox',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1708.04538',
        zh: { name: '前馈视频风格迁移（多帧 FFN）', summary: '按光流把上一帧的笔触移到新位置，再把它和当前画面一起交给前馈网络。', delta: '论文实验使用 FlowNet 2.0。看第 25 页的门框，再看第 43 页的行人，都可以追踪同一处细节有没有跳动。' },
        en: { name: 'Feed-forward video style transfer (multi-frame FFN)', summary: 'Optical flow moves the last frame’s brushstrokes into place. A feed-forward network sees both those strokes and the new frame.', delta: 'The paper used FlowNet 2.0. Compare the moving door frame on P25 with pedestrians on P43 to check continuity.' }
      },
      {
        id: 'vqvae', year: 2017, date: '2017.11', lane: 'generation', org: 'DeepMind',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1711.00937',
        zh: { name: 'VQ-VAE（离散视觉码本）', summary: '用一组离散代码表示图像特征。', delta: '把一张图拆成可以重新组合的视觉单元。' },
        en: { name: 'VQ-VAE', summary: 'A set of discrete codes represents image features.', delta: 'An image becomes a sequence of visual units that can be recombined.' }
      },
      {
        id: 'deep-traffic', year: 2018, date: '2018.01', lane: 'world', org: 'Fridman, Terwilliger & Jenik',
        key: false, studioWork: true, url: 'https://arxiv.org/abs/1801.02805',
        zh: { name: 'DeepTraffic（模拟驾驶与强化学习）', summary: '红车在交通模拟器里学习何时变道，目标是提高平均车速。', delta: 'Addin 的成绩卡记录于 2017 年 2 月，最高平均车速为 63.12 mph。竞赛论文发表于 2018 年。' },
        en: { name: 'DeepTraffic (reinforcement learning)', summary: 'The red car learns when to change lanes in a traffic simulator to improve its average speed.', delta: 'Addin’s February 2017 scorecard shows a best average of 63.12 mph. The competition paper appeared in 2018.' }
      },
      {
        id: 'world-models-2018', year: 2018, date: '2018.03', lane: 'world', org: 'Ha & Schmidhuber',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1803.10122',
        zh: { name: 'World Models（潜空间世界模型）', summary: 'VAE 把路况画面压成一组数字。MDN-RNN 结合这组数字和驾驶动作，预测下一刻可能出现的几种变化。', delta: '研究者在模型模拟的环境中训练控制器，再回到游戏测试。' },
        en: { name: 'World Models', summary: 'A VAE compresses the view. An MDN-RNN takes that representation and the driving action to predict a distribution of possible next states.', delta: 'The team trained a controller inside a learned environment and tested it in the game.' }
      },
      {
        id: 'megadepth-depth', year: 2018, date: '2018.06', lane: 'perception', org: 'Li & Snavely',
        key: false, studioWork: true, url: 'https://www.cs.cornell.edu/projects/megadepth/',
        zh: { name: 'MegaDepth（单目深度估计）', summary: '用网络照片重建的深度数据训练模型估计单图远近。', delta: '做浮雕时可以参考前后关系，尺寸仍需测量。' },
        en: { name: 'MegaDepth', summary: 'Depth data derived from online photo collections trains a single-image depth estimator.', delta: 'Relative depth helps with relief work. Dimensions still need measuring.' }
      },
      {
        id: 'gpt1', year: 2018, date: '2018.06', lane: 'language', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/language-unsupervised/',
        zh: { name: 'GPT-1（生成式预训练）', summary: '先让 Transformer 读大量书籍，练习预测接下来的文字，再用带答案的例子训练它做具体任务。', delta: '同一个读过书的模型，可以分别学做阅读理解和句子分类。' },
        en: { name: 'GPT-1 (generative pretraining)', summary: 'A Transformer learned to predict the next token in books. Labeled examples then taught it specific tasks.', delta: 'The same pretrained model could be fine-tuned for reading comprehension or sentence classification.' }
      },
      {
        id: 'biggan', year: 2018, date: '2018.09', lane: 'generation', org: 'Brock et al.',
        key: false, studioWork: true, url: 'https://arxiv.org/abs/1809.11096',
        zh: { name: 'BigGAN（高分辨率生成）', summary: '团队分阶段验证了 128、256 和 512 像素的正方形图像生成。', delta: '在 2019 年的 GANbreeder 试验里，书柜的轮廓逐渐变成塔楼。' },
        en: { name: 'BigGAN', summary: 'The team trained models at 128, 256 and 512 pixels square.', delta: 'In our 2019 GANbreeder study, the outline of a bookcase gradually became a tower.' }
      },
      {
        id: 'bert', year: 2018, date: '2018.10', lane: 'language', org: 'Devlin et al. · Google',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/1810.04805',
        zh: { name: 'BERT（双向预训练）', summary: '把「阳光从窗户照进来」里的「窗户」遮住。BERT 同时读前后文，猜中间缺了什么。', delta: '同年的 GPT-1 根据左边的词续写。BERT 用 Transformer 编码器读两边，ViT 后来借用了它汇总全局信息的分类标记。' },
        en: { name: 'BERT (bidirectional pretraining)', summary: 'Hide “window” in “Sunlight came through the window into the room.” BERT uses both sides of the gap to predict the missing word.', delta: 'GPT-1 predicts what comes next from preceding text. BERT reads both ways with a Transformer encoder. ViT later borrowed its classification token.' }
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
        id: 'gpt2', year: 2019, date: '2019.02', lane: 'language', org: 'OpenAI',
        key: false, studioWork: false, url: 'https://openai.com/index/better-language-models/',
        zh: { name: 'GPT-2（按开头续写）', summary: '扩大模型和训练文本的规模后，模型可以沿着开头的语气和内容续写一整段。', delta: '给出「推开木门，院子里……」，它会接着描写什么？' },
        en: { name: 'GPT-2 (text completion)', summary: 'A larger model trained on more text could continue a passage in the style of its opening lines.', delta: 'Start with “I opened the wooden gate. In the courtyard…” What comes next?' }
      },
      {
        id: 'energy-model', year: 2019, date: '2019.03', lane: 'generation', org: 'Du & Mordatch',
        key: false, studioWork: true, url: 'https://arxiv.org/abs/1903.08689',
        zh: { name: '能量模型的图像生成（EBM）', summary: '模型给每幅图一个能量值。越符合训练数据的图像，能量往往越低。', delta: '第 33 页的朗之万采样每次朝低能量方向调一点像素，再加一点随机扰动。' },
        en: { name: 'Energy-based image generation (EBM)', summary: 'The model tends to assign lower energy to images that resemble the training data.', delta: 'Each Langevin step on P33 nudges pixels toward lower energy and adds a little randomness.' }
      },
      {
        id: 'ncsn', year: 2019, date: '2019.07', lane: 'generation', org: 'Song & Ermon',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/1907.05600',
        zh: { name: '多噪声级别的得分估计（NCSN）', summary: '把图像加上不同强度的噪声，让网络直接学习每种情况下往哪个方向调整像素。', delta: '生成时从强噪声到弱噪声，逐级细化画面。' },
        en: { name: 'Noise-conditional score networks (NCSN)', summary: 'The network learns which way to adjust pixels at different levels of noise.', delta: 'Sampling works from high to low noise, refining the image at each level.' }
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
        zh: { name: 'GPT-3（少样本学习）', summary: '把几个例子写在提示里，大语言模型（LLM）就能照着做新任务，模型参数保持不变。', delta: '给两段展品介绍和各自的标题，再让它给第三段起标题。' },
        en: { name: 'GPT-3 (few-shot learning)', summary: 'A large language model (LLM) can follow examples in a prompt without updating its weights.', delta: 'Give it two exhibition descriptions with their titles. Ask for a title for a third description.' }
      },
      {
        id: 'ddpm', year: 2020, date: '2020.06', lane: 'generation', org: 'Ho et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2006.11239',
        zh: { name: 'DDPM（去噪扩散概率模型）', summary: '模型学习预测每一步图像中混入的噪声。', delta: '论文把扩散模型的逐步去噪与不同噪声强度下的得分估计联系起来。' },
        en: { name: 'DDPM (Denoising Diffusion)', summary: 'A network learns to predict noise in the image at each step.', delta: 'The paper connects diffusion denoising to score estimation at different noise levels.' }
      },
      {
        id: 'vit', year: 2020, date: '2020.10', lane: 'perception', org: 'Google',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2010.11929',
        zh: { name: 'ViT（视觉 Transformer）', summary: '把图像切分为 Patch Token 送入标准 Transformer 编码。', delta: '借用 BERT 的分类标记，把各图块的信息汇总起来，判断整张图画的是什么。' },
        en: { name: 'ViT (Vision Transformer)', summary: 'Tokenizes image patches for standard Transformer attention.', delta: 'A classification token, as in BERT, collects information from the patches for image classification.' }
      },
      {
        id: 'clip', year: 2021, date: '2021.01', lane: 'language', org: 'OpenAI',
        key: true, studioWork: true, url: 'https://openai.com/index/clip/',
        zh: { name: 'CLIP（图文匹配）', summary: '一个编码器读图，另一个读文字。两者用成对的图文训练，让匹配的图和描述得到更高的相似度分数。', delta: '用「院子里有一棵树」给几张照片排序。哪张分数最高？' },
        en: { name: 'CLIP (image–text matching)', summary: 'An image encoder and a text encoder train on paired examples to score matching images and descriptions more highly.', delta: 'Rank photos by the phrase “a tree in the courtyard.” Which scores highest?' }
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
        zh: { name: 'Flamingo（图文示例学习）', summary: '这种视觉语言模型（VLM）把训练好的视觉模型和语言模型接起来，能读懂交替出现的图片和文字。', delta: '先给几张有图注的照片，再让它照着给新照片配文。' },
        en: { name: 'Flamingo (visual few-shot learning)', summary: 'This vision-language model (VLM) connects pretrained vision and language models to read interleaved images and text.', delta: 'Show a few captioned photos, then ask for a caption for a new one.' }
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
        zh: { name: 'ChatGPT（对话）', summary: '最初的 ChatGPT 基于 GPT-3.5。训练者示范对话，再比较不同回答。模型从反馈里学习如何回应追问。', delta: '让它写一段展览说明，再追问「能缩成一句话吗？」' },
        en: { name: 'ChatGPT (dialogue)', summary: 'The original ChatGPT used GPT-3.5. Trainers demonstrated conversations and ranked replies to teach it to answer follow-up questions.', delta: 'Ask for an exhibition label, then ask “Can you make it one sentence?”' }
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
        id: 'llava', year: 2023, date: '2023.04', lane: 'language', org: 'Liu, Li, Wu & Lee',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2304.08485',
        zh: { name: 'LLaVA（视觉指令微调）', summary: '初版 LLaVA 用 CLIP 的图像编码器读图，把图像特征转换成语言模型 Vicuna 能接收的输入，再用图文问答训练。', delta: '给一张庭院照片，问「树在哪儿？它的影子落在了哪里？」' },
        en: { name: 'LLaVA (visual instruction tuning)', summary: 'The original LLaVA projects features from the CLIP image encoder into inputs for the Vicuna LLM. It trains on instructions about images.', delta: 'Show a courtyard photo. Where is the tree, and where does its shadow fall?' }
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
        id: 'gemini', year: 2023, date: '2023.12', lane: 'language', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2312.11805',
        zh: { name: 'Gemini 1.0（多模态训练）', summary: '在预训练阶段，模型就一起学习文字、图像、声音和视频等不同类型的数据。', delta: '给一张手绘草图和一段设计说明，哪些要求在图里能看到？' },
        en: { name: 'Gemini 1.0 (multimodal training)', summary: 'Gemini trained jointly on text, images, audio and video during pretraining.', delta: 'Show a sketch and a design brief. Which requirements are visible in the drawing?' }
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
        zh: { name: 'Sora（研究演示）', summary: '图像 DiT 在图块上去噪，Sora 用扩散 Transformer 一起处理跨越空间和时间的图块。', delta: '第 25 页用光流对齐已有画面。这里要生成连贯的运动，观察行人经过遮挡后是否仍保持原样。' },
        en: { name: 'Sora research preview', summary: 'An image DiT denoises image patches. Sora uses a diffusion Transformer to process patches spanning space and time.', delta: 'Check if an object stays consistent after it goes out of sight.' }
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
        zh: { name: 'GPT-4o（多模态交互）', summary: '同一个神经网络在文字、视觉和声音上一起训练，可以结合眼前的画面和听到的问题作答。', delta: '展示画稿，开口问「哪扇窗正对着院子？」' },
        en: { name: 'GPT-4o (multimodal interaction)', summary: 'A single neural network trained across text, vision and audio can answer a spoken question about an image.', delta: 'Show a drawing and ask aloud, “Which window faces the courtyard?”' }
      },
      {
        id: 'project-astra', year: 2024, date: '2024.05', lane: 'language', org: 'Google DeepMind',
        key: false, studioWork: false, url: 'https://blog.google/innovation-and-ai/products/google-gemini-update-flash-ai-assistant-io-2024/',
        zh: { name: 'Google Project Astra（实时视觉助手）', summary: '这个基于 Gemini 的研究原型把连续的摄像头画面和语音按时间排在一起，能回忆刚看到的物品。', delta: '镜头转开后，追问「刚才那副眼镜放在哪儿？」' },
        en: { name: 'Google Project Astra (live visual assistant)', summary: 'This Gemini prototype keeps video frames and speech in a shared timeline so it can recall recent events.', delta: 'Turn the camera away and ask, “Where did you see my glasses?”' }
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
        id: 'moshi', year: 2024, date: '2024.09', lane: 'sound', org: 'Kyutai',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2410.00037',
        zh: { name: 'Moshi（全双工语音）', summary: '模型同时处理两路声音，一路是你说的话，一路是自己的回答。它在说话时仍能听到你插话。', delta: '模型正在介绍屋顶，你说「等等，看门口」。试着听它什么时候停下来。' },
        en: { name: 'Moshi (full-duplex speech)', summary: 'Two parallel audio streams carry your voice and the model’s voice. It can hear you interrupt while it speaks, or acknowledge you as you talk.', delta: 'While it describes the roof, say “Wait, look at the door.” Listen for when it stops.' },
        aliases: ['双流语音','边说边听','插话','重叠语音','parallel speech streams','barge-in','backchannel']
      },
      {
        id: 'freeze-omni', year: 2024, date: '2024.11', lane: 'sound', org: 'Xiong Wang et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2411.00774',
        zh: { name: 'Freeze-Omni（语音接话）', summary: '保持语言模型的参数不动，另训练听和说的模块。对话时还要判断什么时候该停下来让人说。', delta: '「嗯」可能只是表示听懂了，「等一下」则常常意味着要打断。' },
        en: { name: 'Freeze-Omni (duplex dialogue)', summary: 'The language model stays frozen while speech input and output modules are trained. The system also learns when to yield the floor.', delta: '“Mm-hmm” can invite the speaker to continue. “Hold on” usually asks them to stop.' },
        aliases: ['语音打断','冻结语言模型','turn-taking','speech-to-speech']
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
        zh: { name: 'Cosmos（世界模型平台）', summary: '用相机轨迹或机器人动作微调后，模型可以预测镜头转动、机械臂伸出时的下一帧。', delta: '设计无人车场景时，可以比较不同天气下的能见度。' },
        en: { name: 'Cosmos', summary: 'Move the virtual camera or give a robot an action. A fine-tuned model predicts the next view.', delta: 'Compare visibility in simulated driving scenes under different weather conditions.' }
      },
      {
        id: 'hunyuan3d-2', year: 2025, date: '2025.01', lane: 'spatial', org: 'Tencent · 腾讯混元',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2501.12202',
        zh: { name: '混元 3D 2.0（形状与贴图）', summary: '看一张椅子照片，Hunyuan3D-DiT 先生成椅子的形状，Hunyuan3D-Paint 再把木纹贴到表面。', delta: '也可以把手工建好的网格交给贴图模型，单独改变表面材质。' },
        en: { name: 'Hunyuan3D 2.0 (shape and texture)', summary: 'Given a chair photo, Hunyuan3D-DiT builds the shape. Hunyuan3D-Paint then adds the wood grain.', delta: 'The texture model can also paint a mesh made by hand.' },
        aliases: ["混元3D","腾讯","形状生成","纹理生成"]
      },
      {
        id: 'deepseek-r1', year: 2025, date: '2025.01', lane: 'language', org: 'DeepSeek',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2501.12948',
        zh: { name: 'DeepSeek-R1（推理训练）', summary: '在有标准答案的题目里，模型尝试不同解法，根据能否算对得到反馈。', delta: '比如一面墙能排几块砖，算完还可以乘回去检查。' },
        en: { name: 'DeepSeek-R1 (reasoning)', summary: 'On tasks with checkable answers, the model tries different approaches and gets feedback on which ones work.', delta: 'For a wall of bricks, multiply the result back out to check the count.' },
        aliases: ["强化学习 RL reasoning 可验证奖励"]
      },
      {
        id: 'sa2va', year: 2025, date: '2025.01', lane: 'perception', org: 'ByteDance',
        key: false, studioWork: false, url: 'https://github.com/bytedance/Sa2VA/blob/main/projects/sa2va/README.md',
        zh: { name: 'Sa2VA 1B（文字指定分割对象）', summary: '用一句「走向门口的那个人」，让模型在视频中逐帧标出目标。', delta: '把语言模型和 SAM 2 结合起来，可以用描述代替点选。' },
        en: { name: 'Sa2VA 1B (segmentation by description)', summary: 'Ask for “the person walking towards the door” to mark that person in each frame.', delta: 'A language model works with SAM 2 to find an object from a description.' },
        aliases: ['Sa2VA-1B 文本分割 指代分割']
      },
      {
        id: 'wan21', year: 2025, date: '2025.02', lane: 'time', org: 'Wan Team · Alibaba',
        key: false, studioWork: false, url: 'https://github.com/Wan-Video/Wan2.1',
        zh: { name: 'Wan2.1 T2V-1.3B（小型文生视频）', summary: '输入一句描述，生成一段 480p 视频。团队公布的 1.3B 版推理显存用量为 8.19 GB。', delta: '同一段提示词，先用小模型试运动，再决定是否要提高分辨率。显存数字来自官方示例，设置不同会有变化。' },
        en: { name: 'Wan2.1 T2V-1.3B (compact text-to-video)', summary: 'A text prompt generates a 480p clip. The team reports 8.19 GB of GPU memory for its 1.3B example.', delta: 'Try the motion at low resolution before scaling up. Memory use depends on the settings.' },
        aliases: ['通义万相 文生视频 Wan 2.1 1.3B']
      },
      {
        id: 'siglip2', year: 2025, date: '2025.02', lane: 'perception', org: 'Google DeepMind',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2502.14786',
        zh: { name: 'SigLIP 2（图文匹配）', summary: '给一张照片，比较「拱门」「楼梯」「天窗」三个词和照片的匹配程度。', delta: '可以临时换一组分类词，直接用多种语言检索图片。这里列出 Base 版。' },
        en: { name: 'SigLIP 2 (image–text matching)', summary: 'Compare a photograph with three labels — arch, staircase and skylight.', delta: 'Change the labels without retraining the classifier. The Base checkpoint also supports multilingual image search.' },
        aliases: ['SigLIP2 Base 视觉编码器 零样本分类 zero-shot classification']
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
        id: 'gemini-robotics', year: 2025, date: '2025.03', lane: 'world', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/',
        zh: { name: 'Gemini Robotics（视觉语言动作）', summary: '以 Gemini 2.0 为基础，模型看着桌面听指令，还能输出控制机械臂的动作。', delta: '说「把积木放进盒子」，模型需要找到物体，再决定手爪怎样移动。' },
        en: { name: 'Gemini Robotics (vision, language and action)', summary: 'Built on Gemini 2.0, the model takes a view of the table and an instruction and outputs robot actions.', delta: 'To put a block in a box, the robot has to locate each object and choose how to move its gripper.' },
        aliases: ["VLA 具身智能 机器人"]
      },
      {
        id: 'o3', year: 2025, date: '2025.04', lane: 'language', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/introducing-o3-and-o4-mini/',
        zh: { name: 'o3（看图推理）', summary: '读一张图纸时，模型可以自己放大、裁切或旋转局部，再据此回答。', delta: '平面图里的尺寸太小，可以先放大那条标注。' },
        en: { name: 'o3 (visual reasoning)', summary: 'The model can zoom, crop or rotate part of a drawing to answer a question about it.', delta: 'A tiny dimension on a plan is easier to read after a close look.' },
        aliases: ["图像推理 thinking with images"]
      },
      {
        id: 'anysplat', year: 2025, date: '2025.05', lane: 'spatial', org: 'Lihan Jiang et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2505.23716',
        zh: { name: 'AnySplat（多图直接生成高斯）', summary: '输入几张没有标注机位的照片，网络一次推理就能预测三维高斯场景。', delta: '用几张室内照片试着补出两个机位之间的视角。' },
        en: { name: 'AnySplat (unposed views to Gaussians)', summary: 'A single forward pass predicts a 3D Gaussian scene from a set of photos without supplied camera poses.', delta: 'Try rendering a view between two of the indoor photographs.' },
        aliases: ["免标定 多视图 3DGS"]
      },
      {
        id: 'codex-agent', year: 2025, date: '2025.05', lane: 'code', org: 'OpenAI',
        key: false, studioWork: false, url: 'https://openai.com/index/introducing-codex/',
        zh: { name: 'Codex（编程代理）', summary: '给出一项任务，Codex 可以阅读项目文件、修改代码，再运行程序检查结果。', delta: '在后来的 Garden House 案例里，Astra 借助 Codex 修改建模脚本，渲染后再检查房间和光线。' },
        en: { name: 'Codex (coding agent)', summary: 'Given a task, Codex can read project files, edit code and run checks on the result.', delta: 'In the later Garden House study, Astra used Codex to revise a modeling script and inspect the rooms and lighting in fresh renders.' },
        aliases: ["Codex","OpenAI Codex","coding agent","编程代理","代码生成","代码智能体","Garden House"]
      },
      {
        id: 'v-jepa-2', year: 2025, date: '2025.06', lane: 'world', org: 'Assran et al. / Meta',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2506.09985',
        zh: { name: 'V-JEPA 2', summary: '先看大量视频，再用机器人操作记录学习动作对场景的影响。', delta: '给定机械臂的动作，模型可以预测接下来场景特征的变化。' },
        en: { name: 'V-JEPA 2', summary: 'Video pretraining precedes action-conditioned learning on robot trajectories.', delta: 'Given a robot arm movement, the model can predict how scene features will change.' }
      },
      {
        id: 'seedance-1', year: 2025, date: '2025.06', lane: 'time', org: 'ByteDance Seed · 字节跳动',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2506.09113',
        zh: { name: 'Seedance 1.0（多镜头生成）', summary: '从一段文字或一张图出发，一次生成多个镜头。比如从建筑全景切到门口特写。', delta: '切镜前后，门框的颜色和入口的位置还能对上吗？' },
        en: { name: 'Seedance 1.0 (multi-shot video)', summary: 'One prompt or image can guide several shots in a single clip, from a wide view of a building to a close-up of its entrance.', delta: 'Does the doorway keep its color and position across the cut?' },
        aliases: ["多镜头","视频生成","DiT"]
      },
      {
        id: '4dgt', year: 2025, date: '2025.06', lane: 'spatial', org: 'Zhen Xu et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2506.08015',
        zh: { name: '4DGT（动态高斯）', summary: '从带机位信息的单目视频预测随时间变化的高斯。可以选一个时刻，再换个角度看。', delta: '回看第 30 页的猫。猫的姿势在变，不能把每一帧都当成同一座静止雕塑。' },
        en: { name: '4DGT (dynamic Gaussians)', summary: 'A monocular video with camera poses yields Gaussians that change over time. Pick a moment, then move the viewpoint.', delta: 'In the cat example on P30 the pose keeps changing. Each view captures a different instant.' },
        aliases: ["4D Gaussian Transformer 4DGS 动态重建 猫"]
      },
      {
        id: 'smolvla', year: 2025, date: '2025.06', lane: 'world', org: 'Hugging Face · LeRobot',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2506.01844',
        zh: { name: 'SmolVLA（小型视觉语言动作模型）', summary: '把相机画面、机械臂的当前位置和一句指令放在一起，预测接下来一小段动作。', delta: '小型机械臂可以用自己采集的示范，继续训练已经公开的模型。' },
        en: { name: 'SmolVLA (compact vision-language-action model)', summary: 'A camera view, the current robot state and an instruction guide a short sequence of actions.', delta: 'A small robot arm can use local demonstrations to fine-tune the released model.' },
        aliases: ['VLA 机器人 机械臂 LeRobot']
      },
      {
        id: 'wan22', year: 2025, date: '2025.07', lane: 'time', org: 'Wan Team · Alibaba',
        key: true, studioWork: false, url: 'https://github.com/Wan-Video/Wan2.2',
        zh: { name: 'Wan2.2 A14B（分阶段去噪）', summary: '两个专家模型分工去噪。噪声多时先安排构图，噪声少时再刻画纹理。', delta: '把木构案例里的形体和木纹分开看，就能理解这两步的区别。' },
        en: { name: 'Wan2.2 A14B (denoising experts)', summary: 'Two experts divide up denoising. One establishes composition at high noise levels, the other refines texture as the noise falls.', delta: 'Think of the timber study. The shape of the beams and the grain of the wood emerge at different stages.' },
        aliases: ["通义万相 Wan 2.2 MoE 混合专家"]
      },
      {
        id: 'genie3', year: 2025, date: '2025.08', lane: 'world', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/',
        zh: { name: 'Genie 3（交互漫游）', summary: '研究演示中，用户可在文字生成的环境里实时改变行进方向。', delta: '走过拐角再折返，看看之前的物体还在不在。' },
        en: { name: 'Genie 3', summary: 'Users navigate a world generated from text in this research demo.', delta: 'Turn a corner and return. Which objects are still there?' }
      },
      {
        id: 'matrix-game-2', year: 2025, date: '2025.08', lane: 'world', org: 'Skywork AI',
        key: false, studioWork: false, url: 'https://github.com/SkyworkAI/Matrix-Game/tree/main/Matrix-Game-2',
        zh: { name: 'Matrix-Game 2.0（键鼠控制）', summary: '给一张起始图，按键前进、用鼠标转头，模型跟着操作生成接下来的画面。', delta: '同一张起始图，先试左转，再试右转。比较两个方向出现的空间。' },
        en: { name: 'Matrix-Game 2.0 (keyboard and mouse)', summary: 'Start with one image. Press a key to walk and move the mouse to turn as the model generates the next frames.', delta: 'Start from the same picture twice. Compare the views after turning left and right.' },
        aliases: ['Matrix Game 2 键鼠交互 interactive video']
      },
      {
        id: 'qwen-image', year: 2025, date: '2025.08', lane: 'generation', org: 'Qwen · Alibaba',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2508.02324',
        zh: { name: 'Qwen-Image（中文图文生成）', summary: '生成海报时，可以把展名、日期和地址一并画进画面。', delta: '先看字写得对不对，再检查标题的位置与留白。' },
        en: { name: 'Qwen-Image (image and text generation)', summary: 'The model can place an exhibition title, date and address in a poster, including Chinese text.', delta: 'Check the lettering first, then look at the position and spacing of the title.' },
        aliases: ['千问 图文排版 中文海报 文生图']
      },
      {
        id: 'qwen-image-edit', year: 2025, date: '2025.08', lane: 'generation', org: 'Qwen Team / Alibaba',
        key: true, studioWork: false, url: 'https://huggingface.co/Qwen/Qwen-Image-Edit',
        zh: { name: 'Qwen-Image-Edit（图像编辑）', summary: '在 Qwen-Image 的基础上，根据文字修改画面，也能替换图中的中英文文字。', delta: '修改海报标题后，检查字形、字间距和背景。' },
        en: { name: 'Qwen-Image-Edit', summary: 'This model extends Qwen-Image to edit images and replace Chinese or English lettering.', delta: 'After changing a poster title, inspect the letterforms, spacing and background.' }
      },
      {
        id: 'dreamer4', year: 2025, date: '2025.09', lane: 'world', org: 'Hafner, Yan & Lillicrap',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2509.24527',
        zh: { name: 'Dreamer 4（模拟练习）', summary: '把游戏画面和键鼠动作放在一起学，预测按键后会看到什么。智能体可以在这个模拟环境里练习。', delta: '回到实际游戏测试，才能知道练习效果。' },
        en: { name: 'Dreamer 4', summary: 'The model predicts how the screen changes with keyboard and mouse input. An agent practices in that simulated game.', delta: 'Test the agent in the game to see which skills transfer.' }
      },
      {
        id: 'sora-2', year: 2025, date: '2025.09', lane: 'time', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/sora-2/',
        zh: { name: 'Sora 2（同步生成声音和画面）', summary: '生成视频时一起生成环境声、动作音效和人物对白。', delta: '听脚步声和落脚时刻能否对上。这里记录的是 2025 年的发布。' },
        en: { name: 'Sora 2 (synchronized sound and video)', summary: 'It generated ambient sound, sound effects and dialogue alongside video.', delta: 'Check the timing of the footsteps against the motion. This entry documents the 2025 release.' },
        aliases: ["音画同步 对白 dialogue"]
      },
      {
        id: 'veo-3-1', year: 2025, date: '2025.10', lane: 'time', org: 'Google DeepMind',
        key: true, studioWork: true, url: 'https://developers.googleblog.com/introducing-veo-3-1-and-new-creative-capabilities-in-the-gemini-api/',
        zh: { name: 'Veo 3.1（参考图与视频续写）', summary: '用参考图指定画面里的对象，给出首尾两帧生成中间的动作，或让已有片段继续往下演。', delta: '在 Fake Revit 的八个镜头里，跟着镜头移动看玻璃转角和屋架的连接处。' },
        en: { name: 'Veo 3.1 (references and video extension)', summary: 'Reference images guide subjects. A first and last frame can guide the motion between them. An existing clip can also be extended.', delta: 'In the eight Fake Revit shots, follow the glass corners and roof joints as the camera moves.' },
        aliases: ["Veo","Veo 3.1","Veo3.1","Google Veo","Fake Revit","建筑镜头","视频续写","首尾帧"]
      },
      {
        id: 'ellsa', year: 2025, date: '2025.10', lane: 'sound', org: 'Siyin Wang et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2510.16756',
        zh: { name: 'ELLSA（听、看、说与行动）', summary: '机器人一边看桌面、一边动手，还能听见你改口，停下正在做的动作。', delta: '比如手刚伸向红色积木，你说「等等，换蓝色的」。' },
        en: { name: 'ELLSA (listen, look, speak and act)', summary: 'A robot can keep watching the table and listening as it moves. A new instruction can interrupt its current action.', delta: 'Imagine saying “Wait, the blue one” while the robot reaches for the red block.' },
        aliases: ['动作打断','机器人操作','SA-MoE','action barge-in','robot manipulation']
      },
      {
        id: 'qwen3-vl', year: 2025, date: '2025.10', lane: 'language', org: 'Qwen · Alibaba',
        key: false, studioWork: false, url: 'https://github.com/QwenLM/Qwen3-VL#news',
        zh: { name: 'Qwen3-VL 32B（图文与视频理解）', summary: '读一段走廊视频，找到镜头经过门口的时刻，指出是哪一帧。', delta: 'MiniMax H3 用 Qwen3-VL-32B 编码参考材料，再交给音视频生成网络。' },
        en: { name: 'Qwen3-VL 32B (image and video understanding)', summary: 'Ask when the camera passes a doorway in a corridor video and locate the frame.', delta: 'MiniMax H3 uses Qwen3-VL-32B to encode reference material before generating sound and video.' },
        aliases: ['Qwen3-VL-32B-Instruct Qwen VL 视觉语言模型']
      },
      {
        id: 'rae', year: 2025, date: '2025.10', lane: 'generation', org: 'Boyang Zheng et al. · NYU',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2510.11690',
        zh: { name: 'RAE（表征自编码器）', summary: '让擅长认图的模型提取特征，再训练解码器把这些特征还原成图。', delta: 'DiT 可以直接在这些特征上学习去噪。论文比较了 DINO、SigLIP 和 MAE 等编码器。' },
        en: { name: 'RAE (representation autoencoders)', summary: 'A vision encoder extracts features. A trained decoder turns those features back into an image.', delta: 'DiT can learn to denoise in this feature space. The paper compares DINO, SigLIP and MAE encoders.' },
        aliases: ['表征自编码器 DiT RAE Representation Autoencoders']
      },
      {
        id: 'marble-atlas', year: 2025, date: '2025.11', lane: 'spatial', org: 'World Labs',
        key: true, studioWork: false, url: 'https://worldlabs.ai/blog/marble-world-model',
        zh: { name: 'Marble（可漫游场景）', summary: '根据文字、图片或视频生成可探索的三维环境。', delta: '先摆好场景，再尝试不同的机位和取景。' },
        en: { name: 'Marble', summary: 'Text, images or video can guide the creation of a navigable 3D environment.', delta: 'Try different camera positions and framings in the same scene.' }
      },
      {
        id: 'sam3', year: 2025, date: '2025.11', lane: 'perception', org: 'Meta AI',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2511.16719',
        zh: { name: 'SAM 3（按概念分割）', summary: '说一句「所有红椅子」，或给一张椅子示例，模型就能在图像或视频里找出并分割符合条件的物体。', delta: '把条件改成「折叠椅」，对比被选中的范围。' },
        en: { name: 'SAM 3 (concept segmentation)', summary: 'A phrase like “all red chairs” or an example image can select matching objects throughout an image or video.', delta: 'Change the prompt to “folding chairs” and compare the masks.' },
        aliases: ["Segment Anything Model 3 概念分割"]
      },
      {
        id: 'nano-pro', year: 2025, date: '2025.11', lane: 'generation', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://blog.google/innovation-and-ai/products/nano-banana-pro/',
        zh: { name: 'Nano Banana Pro（图文排版）', summary: '用 Gemini 3 Pro Image 生成带文字的图，可以要求它安排标题、注释和图例。', delta: '同一张展览海报分别试试中英文标题，比较字距和留白。' },
        en: { name: 'Nano Banana Pro (image and type)', summary: 'Gemini 3 Pro Image can arrange a headline, annotations and a legend in a generated illustration.', delta: 'Compare the spacing of Chinese and English titles on the same poster.' },
        aliases: ["Gemini 3 Pro Image 香蕉 多语种文字"]
      },
      {
        id: 'sima2', year: 2025, date: '2025.11', lane: 'world', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://deepmind.google/blog/sima-2-an-agent-that-plays-reasons-and-learns-with-you-in-virtual-3d-worlds/',
        zh: { name: 'SIMA 2（在虚拟世界里行动）', summary: '研究者让 SIMA 2 在 Genie 3 临时生成的环境里看画面、听指令、自己决定怎么走。', delta: '一个模型生成街道，另一个模型负责走到街角。' },
        en: { name: 'SIMA 2 (acting in virtual worlds)', summary: 'Researchers tested SIMA 2 in worlds generated by Genie 3. The agent observes its surroundings and chooses actions to follow an instruction.', delta: 'One model makes the street. The other navigates to the corner.' },
        aliases: ["agent 交互环境 智能体"]
      },
      {
        id: 'hyvideo15', year: 2025, date: '2025.11', lane: 'time', org: 'Tencent Hunyuan',
        key: false, studioWork: false, url: 'https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5',
        zh: { name: '混元视频 1.5（文生与图生视频）', summary: '给一张室内照片，加一句「镜头向窗边移动」，生成沿途的画面。', delta: '8.3B 模型支持从文字或首帧出发。比较两种输入下窗框的位置。' },
        en: { name: 'HunyuanVideo 1.5 (text and image to video)', summary: 'Start with a room photograph and ask the camera to move towards the window.', delta: 'The 8.3B model accepts text or a starting frame. Compare the position of the window in both clips.' },
        aliases: ['HunyuanVideo-1.5 HYVideo 1.5 腾讯混元视频']
      },
      {
        id: 'da3-base', year: 2025, date: '2025.11', lane: 'spatial', org: 'ByteDance Seed',
        key: false, studioWork: false, url: 'https://github.com/ByteDance-Seed/Depth-Anything-3',
        zh: { name: 'Depth Anything 3 Base（多视角深度）', summary: '给出几张建筑照片，估计画面中各处的相对远近和拍摄机位。', delta: '换一张照片看同一扇窗。两次估计能否放进同一个坐标系？' },
        en: { name: 'Depth Anything 3 Base (multi-view depth)', summary: 'From several photographs of a building, estimate relative depth and the camera poses.', delta: 'Can the same window in two views be placed in one coordinate system?' },
        aliases: ['DA3-BASE 相对深度 相机位姿']
      },
      {
        id: 'qwen-layered', year: 2025, date: '2025.12', lane: 'generation', org: 'Qwen Team · Alibaba',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2512.15603',
        zh: { name: 'Qwen-Image-Layered（拆分图层）', summary: '把一张合成图拆成带透明度的图层，前景与背景可以分开移动和修改。', delta: '拖开前面的椅子，看看原本被挡住的墙面怎样补齐。' },
        en: { name: 'Qwen-Image-Layered (layer decomposition)', summary: 'A flattened image becomes a stack of transparent layers. Foreground and background can move independently.', delta: 'Move the chair and inspect the wall that was hidden behind it.' },
        aliases: ["RGBA 分层 千问图像"]
      },
      {
        id: 'sharp', year: 2025, date: '2025.12', lane: 'spatial', org: 'Apple',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2512.10685',
        zh: { name: 'SHARP（单图生成邻近视角）', summary: '从一张照片预测三维高斯，向旁边挪一点机位就能看出前后的视差。', delta: '适合看原机位附近的角度。背面仍缺少观测。' },
        en: { name: 'SHARP (nearby views from one photo)', summary: 'A single photo yields 3D Gaussians. A small camera move reveals parallax between foreground and background.', delta: 'The method targets nearby views. The back of an object remains unobserved.' },
        aliases: ["Apple SHARP 单图重建 3DGS"]
      },
      {
        id: 'trellis-2', year: 2025, date: '2025.12', lane: 'spatial', org: 'Microsoft Research',
        key: false, studioWork: false, url: 'https://github.com/microsoft/TRELLIS.2',
        zh: { name: 'TRELLIS.2 4B（带材质的网格）', summary: '从一张物体照片生成三维网格，同时估计颜色、粗糙度和金属感。', delta: '转动光源，区分跟着光线移动的反光和物体表面固定的纹理。' },
        en: { name: 'TRELLIS.2 4B (textured mesh)', summary: 'A single object image guides a mesh with color, roughness and metallic properties.', delta: 'Move the light to distinguish reflections from fixed surface markings.' },
        aliases: ['TRELLIS.2-4B PBR 网格材质']
      },
      {
        id: 'lingbot-happyoyster', year: 2026, date: '2026.01', lane: 'world', org: 'Robbyant',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2601.20540',
        zh: { name: 'LingBot-World（初版）', summary: '按下前进或转向键，模型就根据操作接着生成眼前的画面。', delta: '改变镜头方向，观察空间遮挡和远处景物的变化。' },
        en: { name: 'LingBot-World', summary: 'The team released an interactive video world model and code.', delta: 'Steer the camera and watch occlusions and distant scenery change.' }
      },
      {
        id: 'personaplex', year: 2026, date: '2026.01', lane: 'sound', org: 'NVIDIA',
        key: false, studioWork: false, url: 'https://research.nvidia.com/labs/adlr/personaplex/',
        zh: { name: 'PersonaPlex（角色与音色）', summary: '在 Moshi 上继续训练。用文字设定角色，用一段录音指定音色，对话时仍能边说边听。', delta: '同一段展览导览，换一个角色，比较讲解的口吻和停顿。' },
        en: { name: 'PersonaPlex (role and voice)', summary: 'Fine-tuned from Moshi, it takes a role description and a voice sample. It can still listen as it speaks.', delta: 'Try the same gallery tour with two roles. Compare the pacing and pauses.' },
        aliases: ['PersonaPlex-7B','音色控制','角色控制','voice conditioning']
      },
      {
        id: 'flux-klein', year: 2026, date: '2026.01', lane: 'generation', org: 'Black Forest Labs',
        key: false, studioWork: false, url: 'https://bfl.ai/blog/flux2-klein-towards-interactive-visual-intelligence',
        zh: { name: 'FLUX.2 [klein] 4B（轻量图像生成与编辑）', summary: '输入文字生成图像，也可以用参考图改局部。这里选用 4B 版。', delta: '把沙发的面料从皮革换成亚麻，比较接缝、褶皱和反光。4B 和 9B 的许可不同。' },
        en: { name: 'FLUX.2 [klein] 4B (generation and editing)', summary: 'Use a prompt to generate an image or references to edit part of it. This entry uses the 4B model.', delta: 'Try changing leather upholstery to linen. Compare seams, folds and highlights. The 4B and 9B licenses differ.' },
        aliases: ['FLUX 2 klein 4B Flux2 klein']
      },
      {
        id: 'minicpm-o-45', year: 2026, date: '2026.02', lane: 'sound', org: 'OpenBMB · Junbo Cui et al.',
        key: true, studioWork: false, url: 'https://openbmb.cn/newsroom/minicpm-o-4-5-full-duplex-open-source',
        sources: [{ label: 'arXiv', url: 'https://arxiv.org/abs/2604.27393' }],
        zh: { name: 'MiniCPM-o 4.5（全双工视听）', summary: '模型一边回答，一边接收摄像头画面和声音。画面发生变化时，它可以主动开口。', delta: '把建筑模型转到背面，背面的楼梯刚出现时，助手能看到吗？' },
        en: { name: 'MiniCPM-o 4.5 (full-duplex vision and speech)', summary: 'The model keeps processing live video and sound as it answers. A change in the scene can prompt it to speak.', delta: 'Turn a model building around. Can the assistant notice the stairs as they come into view?' },
        aliases: ['MiniCPM o 4.5','端侧视听','实时多模态','omnimodal','streaming video']
      },
      {
        id: 'seedance-2', year: 2026, date: '2026.02', lane: 'time', org: 'ByteDance Seed · 字节跳动',
        key: true, studioWork: false, url: 'https://seed.bytedance.com/en/blog/seedance-2-0-official-launch',
        zh: { name: 'Seedance 2.0（多种参考素材）', summary: '用照片定构图，用视频示范镜头怎么走，用音频给出节奏，再写一句指令生成带声音的画面。', delta: '保留同一张立面照片，换一段运镜参考，比较两次经过入口的路线。' },
        en: { name: 'Seedance 2.0 (mixed references)', summary: 'A photo can guide composition, a video can demonstrate camera movement and audio can set the rhythm. A text instruction brings them together in a clip with sound.', delta: 'Keep the façade photo and switch the camera reference. Compare the two paths past the entrance.' },
        aliases: ["多模态参考","运镜","音画生成"]
      },
      {
        id: 'qwen-coder-next', year: 2026, date: '2026.02', lane: 'code', org: 'Qwen · Alibaba',
        key: false, studioWork: false, url: 'https://github.com/QwenLM/Qwen3-Coder',
        zh: { name: 'Qwen3-Coder-Next（编程模型）', summary: '让模型改一段绘图程序，运行后根据报错继续修改。', delta: '模型每次计算只用到一部分参数，装载完整权重还需要考虑整体大小。' },
        en: { name: 'Qwen3-Coder-Next (coding model)', summary: 'Ask the model to change a drawing program, run it and revise it in response to errors.', delta: 'Only some parameters are active at a time. Loading the full model still takes memory.' },
        aliases: ['Qwen Coder Next 编程智能体 代码生成']
      },
      {
        id: 'leworldmodel', year: 2026, date: '2026.03', lane: 'world', org: 'Maes et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2603.19312',
        zh: { name: 'LeWorldModel（特征预测）', summary: '用像素图像端到端训练预测模型。', delta: '模型学习下一时刻的场景特征，可用于规划。' },
        en: { name: 'LeWorldModel', summary: 'The authors train a predictive model directly from pixels.', delta: 'Predicted scene features can guide planning.' }
      },
      {
        id: 'sam31', year: 2026, date: '2026.03', lane: 'perception', org: 'Meta AI',
        key: true, studioWork: false, url: 'https://ai.meta.com/blog/segment-anything-model-3/',
        zh: { name: 'SAM 3.1（多目标跟踪）', summary: '模型把多个物体放在一起处理，一次前向计算最多可以跟踪 16 个对象。', delta: '在展厅人流里观察几位观众交错走过后，标记能不能跟对人。' },
        en: { name: 'SAM 3.1 (multi-object tracking)', summary: 'One forward pass can track up to 16 objects by processing them together.', delta: 'Watch what happens to each mask when visitors cross paths in a gallery.' },
        aliases: ["multiplexing 目标追踪"]
      },
      {
        id: 'ltx23', year: 2026, date: '2026.03', lane: 'time', org: 'Lightricks',
        key: false, studioWork: false, url: 'https://docs.ltx.io/changelog/2026/3/5',
        zh: { name: 'LTX-2.3（同步音画生成）', summary: '给一张街景照片，生成车辆穿过画面的视频和同步声音。', delta: '有完整模型和八步蒸馏版。先听发动机的声音是否跟得上车的位置。' },
        en: { name: 'LTX-2.3 (joint audio and video)', summary: 'Generate passing vehicles and synchronized sound from a street photograph.', delta: 'Compare the full model with the eight-step distilled version. Does the engine sound follow the vehicle?' },
        aliases: ['LTX 2.3 同步音画 蒸馏']
      },
      {
        id: 'matrix-game-3', year: 2026, date: '2026.03', lane: 'world', org: 'Skywork AI',
        key: false, studioWork: false, url: 'https://github.com/SkyworkAI/Matrix-Game/tree/main/Matrix-Game-3',
        zh: { name: 'Matrix-Game 3.0（视角记忆）', summary: '走出一间屋子再折返，模型根据相机位置找回之前的画面，帮助它记住门窗的位置。', delta: '这里的实验是回到同一处，检查转身后再出现的物体有没有变化。' },
        en: { name: 'Matrix-Game 3.0 (camera-aware memory)', summary: 'Leave a room and return. The model uses the camera pose to recall earlier views and keep features such as windows in place.', delta: 'Revisit a known viewpoint and look for objects that changed while out of sight.' },
        aliases: ['Matrix Game 3 长时记忆 long-horizon memory']
      },
      {
        id: 'happyoyster', year: 2026, date: '2026.04', lane: 'world', org: 'Alibaba',
        key: false, studioWork: false, url: 'https://www.alibabacloud.com/blog/alibaba-launches-happyoyster-a-world-model-product-for-real-time-immersive-creation-and-interaction_603048',
        zh: { name: 'HappyOyster（漫游和导演模式）', summary: '用户可在场景中漫游，也可以在视频生成时调整情节。', delta: '比较控制视角和安排事件各自能改变什么。' },
        en: { name: 'HappyOyster', summary: 'Users can explore a scene or direct the action as video unfolds.', delta: 'Compare steering the camera with directing an event.' }
      },
      {
        id: 'images-2', year: 2026, date: '2026.04', lane: 'generation', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/introducing-chatgpt-images-2-0/',
        zh: { name: 'ChatGPT Images 2.0（先规划再出图）', summary: '在思考模式下，模型能先查资料、安排画面，再生成并检查图片。', delta: '比如为一组展板统一标题、配色和说明图的位置。' },
        en: { name: 'ChatGPT Images 2.0 (planning an image)', summary: 'In thinking mode the model can look up information, plan the composition and check its output.', delta: 'Try keeping the title, colors and diagrams aligned across a series of exhibition panels.' },
        aliases: ["GPT Image 2 thinking 图像生成"]
      },
      {
        id: 'cosmos3', year: 2026, date: '2026.05', lane: 'world', org: 'NVIDIA',
        key: false, studioWork: false, url: 'https://huggingface.co/nvidia/Cosmos3-Nano#action-forward-dynamics',
        zh: { name: 'Cosmos 3（按动作预测画面）', summary: '给模型一张起始画面和机械臂接下来的一串动作，生成机械臂执行动作时的视频。', delta: '模拟里的动作能在真实空间里完成吗？' },
        en: { name: 'Cosmos 3', summary: 'The model takes an initial frame and a sequence of robot arm actions, then generates video of the arm performing them.', delta: 'Could a physical robot perform the simulated action?' }
      },
      {
        id: 'vggt-omega', year: 2026, date: '2026.05', lane: 'spatial', org: 'Jianyuan Wang et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2605.15195',
        zh: { name: 'VGGT-Ω（运动场景几何）', summary: '在 VGGT 的基础上处理有运动物体的画面，估计每帧的深度和相机位置。', delta: '镜头在走，人也在走。地面和墙面可以帮助判断相机怎么动。' },
        en: { name: 'VGGT-Ω (dynamic scene geometry)', summary: 'VGGT-Ω extends geometric prediction to scenes with moving objects, estimating depth and camera poses across frames.', delta: 'When both camera and subject move, the floor and walls help reveal the camera motion.' },
        aliases: ["VGGT Omega VGGTΩ 动态场景"]
      },
      {
        id: 'lingbot-world-2', year: 2026, date: '2026.07', lane: 'world', org: 'Gao et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2607.07534',
        zh: { name: 'LingBot-World 2.0', summary: '加入了更多角色动作和文字触发的场景事件。', delta: '改变一个事件，检查角色和背景能否保持连贯。' },
        en: { name: 'LingBot-World 2.0', summary: 'The follow-up model supports more actions and text-driven events.', delta: 'Change one event and check continuity in the character and setting.' }
      },
      {
        id: 'gpt-live', year: 2026, date: '2026.07', lane: 'sound', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/introducing-gpt-live/',
        zh: { name: 'GPT-Live（全双工对话）', summary: '你说到一半停下来想词，模型可以等一等，或者轻声应一句「嗯」，继续听你往下说。', delta: '模型开口以后，仍然听得见你补充的新要求。' },
        en: { name: 'GPT-Live (full-duplex conversation)', summary: 'When you pause to find a word, the model can wait or say “mm-hmm” while you finish the thought.', delta: 'It continues listening for corrections after it starts to speak.' },
        aliases: ['GPT-Live-1','语音应答','实时语音','backchannel']
      },
      {
        id: 'minimax-h3', year: 2026, date: '2026.08', lane: 'time', org: 'MiniMax · 海螺',
        key: false, studioWork: false, url: 'https://www.minimax.io/news/minimax-h3-open-source',
        zh: { name: 'MiniMax H3（多模态参考与同步音画）', summary: '给首尾两帧，或用图片、视频和声音作参考。H3-Base 一起生成 768p 画面和立体声。', delta: '公开权重对应基础模型。首发时，完整 2K 流程里的指令处理和超分仍需在线服务。' },
        en: { name: 'MiniMax H3 (multimodal references and sound)', summary: 'Supply first and last frames or combine images, video and sound as references. H3-Base generates 768p video and stereo audio together.', delta: 'The published weights cover the base model. At launch, prompt processing and upscaling in the full 2K workflow used hosted services.' },
        aliases: ['MiniMax-H3 海螺 H3 Hailuo H3 Ref2VA FL2VA H3-Base']
      },
      {
        id: 'qwen38', year: 2026, date: '2026.08', lane: 'language', org: 'Qwen · Alibaba',
        key: false, studioWork: false, url: 'https://github.com/QwenLM/Qwen3.8#news',
        zh: { name: 'Qwen3.8 27B（多模态推理）', summary: '把设计说明、平面图和现场视频放在一起，找出门窗位置的差异。', delta: '用图纸上的编号核对它指出的房间。' },
        en: { name: 'Qwen3.8 27B (multimodal reasoning)', summary: 'Compare a design brief, floor plan and walkthrough video to locate discrepancies in door and window placement.', delta: 'Check the room it identifies against the labels on the plan.' },
        aliases: ['Qwen3.8-27B 千问 多模态推理']
      },
      {
        id: 'astra-blender', year: 2026, date: '2026.09', lane: 'spatial', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://developers.openai.com/blog/architectural-visualization-with-astra',
        zh: { name: 'OpenAI GPT-6 Astra 与 Blender', summary: 'Astra 在 Codex 中写脚本，用 Blender 建模，看预览图检查构图和灯光，再改脚本重新渲染。', delta: '想让客厅看起来有人住，可以从沙发上的毯子、灯光和材质看起。' },
        en: { name: 'OpenAI GPT-6 Astra and Blender', summary: 'In Codex, Astra scripts a Blender scene, inspects the composition and lighting in preview renders, then revises the script and renders again.', delta: 'What makes a living room feel occupied? Look at the throw on the sofa, the lighting and the materials.' }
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
      },
      {
        id: 'kling4', year: 2026, date: '2026.10', lane: 'time', org: 'Kuaishou · 快手',
        key: true, studioWork: false, url: 'https://ir.kuaishou.com/news-releases/news-release-details/kling-ai-officially-launches-next-generation-kling-40-raising/',
        zh: { name: '可灵 4.0（多关键帧）', summary: '可以提供最多十张关键帧，指定镜头依次经过哪些画面。', delta: '依次放入院门、大厅、露台三张图，检查穿过门洞时的衔接。' },
        en: { name: 'Kling 4.0 (multiple keyframes)', summary: 'Up to ten keyframes can guide the sequence of views in a shot.', delta: 'Use the gate, the hall and the terrace as anchors and inspect the transitions through the doorways.' },
        aliases: ["Kling 4.0 可灵AI 运镜"]
      },
      {
        id: 'frameboy', year: 2026, date: '2026.11', lane: 'world', org: 'World Labs',
        key: false, studioWork: false, url: 'https://worldlabs.ai/blog/atlas-realtime',
        zh: { name: 'Frameboy（实时漫游）', summary: 'Frameboy 用加速版 Atlas 跟随镜头移动，边走边生成眼前的画面。', delta: '在浏览器里转动镜头，观察新视角出现的速度。' },
        en: { name: 'Frameboy', summary: 'An optimized version of Atlas generates the next view as you steer the camera.', delta: 'Turn the camera in the browser demo and watch how quickly the view responds.' }
      },
      {
        id: 'meshy-75', year: 2026, date: '2026.11', lane: 'spatial', org: 'Meshy',
        key: true, studioWork: false, url: 'https://www.meshy.ai/blog/meshy-7-5-launch',
        zh: { name: 'Meshy 7.5（高模与低模）', summary: '开启低面数选项，一次得到精细和轻量两版网格。细小的凹凸从高模烘焙到低模的法线贴图里。', delta: '转动光源看雕花的明暗，再从侧面看低模的轮廓。哪些细节只在光影里？' },
        en: { name: 'Meshy 7.5 (high and low poly)', summary: 'The low-poly option generates a detailed mesh and a lighter one. A baked normal map carries fine surface relief to the lighter mesh.', delta: 'Move a light across the carving, then check its silhouette. Which details appear only in the shading?' },
        aliases: ["高低模","减面","低多边形","法线烘焙","normal map baking"]
      },
      {
        id: 'gemini4-neon', year: 2026, date: '2026.11', lane: 'language', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://deepmind.google/models/model-cards/gemini-4-neon/',
        zh: { name: 'Gemini 4 Neon（多模态推理）', summary: '把视频、图片和文档放在一起分析，也能根据要求写代码。', delta: '比如把现场视频和设计图放在一起，找出入口位置的变化。' },
        en: { name: 'Gemini 4 Neon (multimodal reasoning)', summary: 'The model can analyze video, images and documents together and write code in response.', delta: 'Compare a walkthrough with a plan to locate a change in the entrance.' },
        aliases: ["Gemini4 多模态理解"]
      },
      {
        id: 'tracks-4dgs', year: 2026, date: '2026.11', lane: 'spatial', org: 'Leo Segre et al.',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2612.00210',
        zh: { name: 'TracksTo4DGS（从点轨迹重建运动）', summary: '跟踪视频里同一个点，用深度和机位把轨迹还原到三维空间，再让高斯沿着轨迹移动。', delta: '以猫的耳尖为例，可以分别描述它在何处、何时动了一下。' },
        en: { name: 'TracksTo4DGS (tracks to moving Gaussians)', summary: 'Track points in a video and use depth and camera poses to lift their paths into 3D. The Gaussians move along those paths.', delta: 'Consider the tip of a cat’s ear. Its path records where it was and when it moved.' },
        aliases: ["4DGS VGGT-Ω AllTracker 动态高斯 动猫"]
      },
      {
        id: 'gpt-63-astra', year: 2026, date: '2026.12', lane: 'language', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://developers.openai.com/api/docs/models/gpt-6.3-astra',
        zh: { name: 'GPT-6.3 Astra', summary: '把草图和预览图一起交给模型。它能找出构图差异，再改代码调整画面。', delta: '比如窗户画得太高，可以让它对照草图修改窗台的位置。' },
        en: { name: 'GPT-6.3 Astra', summary: 'The model can compare a sketch with a preview, spot a difference and revise the code that draws it.', delta: 'If a window looks too high, use the sketch to guide a change to the sill height.' }
      },
      {
        id: 'hidream-video-11', year: 2026, date: '2026.12', lane: 'time', org: 'HiDream · 智象',
        key: true, studioWork: false, url: 'https://hiharness.ai/docs/hidream_o/video/video_request.html',
        zh: { name: 'HiDream-O1-Video-1.1（视频生成）', summary: '可以给一张参考图，也可以指定首尾两帧，让模型生成中间的运动。', delta: '从院门到走廊，观察镜头经过门框时，柱子的位置是否连贯。' },
        en: { name: 'HiDream-O1-Video-1.1', summary: 'Use a reference image or specify the first and last frames to guide the motion between them.', delta: 'As the camera crosses a doorway, follow the columns on the other side.' }
      },
      {
        id: 'hidream-a1', year: 2026, date: '2026.12', lane: 'world', org: 'HiDream · 智象',
        key: true, studioWork: false, url: 'https://arxiv.org/abs/2612.22396',
        zh: { name: 'HiDream-A1（可编程交互世界）', summary: '程序记录物体的位置和动作结果。挪走一把椅子，下一步就从椅子的新位置继续。', delta: '改变物体的重量，再施加相同的推力，看它能移动多远。' },
        en: { name: 'HiDream-A1', summary: 'Code tracks objects and the effects of actions. Move a chair and the next step starts with the chair in its new position.', delta: 'Change the mass of an object and apply the same push again.' }
      },
      {
        id: 'tripo-h35', year: 2026, date: '2026.12', lane: 'spatial', org: 'Tripo',
        key: true, studioWork: false, url: 'https://developers.tripo3d.ai/en/models/v3-5',
        zh: { name: 'Tripo H3.5（物体网格）', summary: '输入文字、一张或多张照片，生成带材质的物体网格。关掉贴图，就能检查雕花的实际起伏。', delta: '把木雕转到侧面，分辨哪些细节来自几何形状，哪些来自贴图。' },
        en: { name: 'Tripo H3.5', summary: 'Text, one image or several views can guide a textured object mesh. Hide the texture to inspect the relief.', delta: 'Rotate the carving to see which details change its silhouette.' }
      },
      {
        id: 'skydive', year: 2026, date: '2026.12', lane: 'sound', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/meet-skydive/',
        zh: { name: 'Skydive（全双工桌面交互）', summary: '你还在说「把标题挪到右上角」，它就能开始移动。看着屏幕补一句「再往左一点」，它能接着改。', delta: '这里同时进行的是接收指令和操作桌面。你可以在动作完成前改变要求。' },
        en: { name: 'Skydive (full-duplex desktop interaction)', summary: 'It can start moving a title while you describe the layout. As you watch, say “A little farther left” to adjust the result.', delta: 'Listening and desktop actions overlap. You can change the instruction while the action is underway.' },
        aliases: ['语音控制电脑','边听边做','桌面操作','computer use','voice control','mid-task steering']
      },
      {
        id: 'gpt-live-12', year: 2026, date: '2026.12', lane: 'sound', org: 'OpenAI',
        key: true, studioWork: false, url: 'https://openai.com/index/introducing-gpt-live-1-2/',
        zh: { name: 'GPT-Live-1.2（全双工视频）', summary: '在 GPT-Live 的双向语音上加入实时画面。你指着图纸时，助手能边讲边看手指移到了哪里。', delta: '从平面图切到剖面图，观察回答会怎样跟着画面变化。' },
        en: { name: 'GPT-Live-1.2 (full-duplex video)', summary: 'Live video joins the two-way audio stream. While describing a drawing, the assistant can see where your finger moves.', delta: 'Switch from a plan to a section and listen for how the explanation changes.' },
        aliases: ['GPT-Live 1.2','实时视频理解','边看边说','live video understanding']
      },
      {
        id: 'skydive-neo', year: 2026, date: '2026.12', lane: 'sound', org: 'Qize Yu et al.',
        key: false, studioWork: false, url: 'https://arxiv.org/abs/2612.36607',
        zh: { name: 'Skydive-Neo（全双工桌面操作）', summary: '另一支研究团队让模型持续接收声音和屏幕画面，同时执行点击或输入。', delta: '语音里的停顿和重音也能帮助理解指令。OSS 版提供完整推理权重，作者示例使用两张 80 GB 级显卡。' },
        en: { name: 'Skydive-Neo (full-duplex computer use)', summary: 'An independent research team built an agent that continues to process speech and screen updates as it clicks or types.', delta: 'Pauses and emphasis help guide an action. The OSS version provides complete inference weights. The authors show a setup with two 80 GB-class GPUs.' },
        aliases: ['Skydive-Neo-OSS','语音智能体','GUI agent','voice computer-use agent','CUA']
      },
      {
        id: 'martel', year: 2026, date: '2026.12', lane: 'spatial', org: 'World Labs',
        key: true, studioWork: false, url: 'https://worldlabs.ai/blog/martel',
        zh: { name: 'Martel（三维场景生成研究）', summary: 'Martel 在 Atlas 上微调，从单图生成整片可编辑的三维场景，输出三维高斯或带材质的三角网格。', delta: '走过街角再回头，前后两次看到的窗户都来自同一份三维场景。' },
        en: { name: 'Martel (research)', summary: 'Fine-tuned from Atlas, Martel turns one image into an editable scene of Gaussian splats or textured triangles.', delta: 'Round the corner and look back. Both views are rendered from the same 3D scene.' }
      },
      {
        id: 'nano-3', year: 2026, date: '2026.12', lane: 'generation', org: 'Google DeepMind',
        key: true, studioWork: false, url: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/',
        zh: { name: 'Nano Banana 3（按对象编辑）', summary: '选中画面里的一件物体，移动它或改变材质，同时保留周围的构图。', delta: '把展柜从木头换成玻璃，检查后面的字和前面的反光。' },
        en: { name: 'Nano Banana 3 (object editing)', summary: 'Select an object to move it or change its material while preserving the surrounding composition.', delta: 'Change a display case from wood to glass, then check the lettering and reflections.' },
        aliases: ["局部编辑 物体选择"]
      },
      {
        id: 'oyster15', year: 2026, date: '2026.12', lane: 'world', org: 'Alibaba · 阿里云',
        key: true, studioWork: false, url: 'https://help.aliyun.com/zh/model-studio/happyoyster-1-5-adventure',
        zh: { name: 'HappyOyster 1.5 Adventure（漫游中改场景）', summary: '控制行进方向和视角时，还可以用文字改变环境或角色动作。', delta: '例如向山谷走去时，输入「开始下雪」。第 47 页的拼图作品使用早期版本。' },
        en: { name: 'HappyOyster 1.5 Adventure', summary: 'Text instructions can change the surroundings or the character’s actions while you steer the camera.', delta: 'For example, ask for snow while walking into a valley. The puzzle piece on P47 uses an earlier version.' },
        aliases: ["文字控制 实时交互 世界模型"]
      }
    ]
  };

  // Problem tracks: the question each technique answers, when it was first posed,
  // and how later work mostly made it cheaper, faster or more reliable.
  const T = window.AI_ART_PRESO_TIMELINE;
  T.problemGroups = [
    { id: '2d', zh: '二维像素：看懂、切分与生成', en: '2D pixels: see, segment & synthesize' },
    { id: 'language', zh: '语言与控制：图文互通与画风定制', en: 'Language & control: vision-text bridge & steering' },
    { id: 'spatiotemporal', consistency: true,
      zh: '三维、时间与世界：共同依赖多图与时空一致性（不变性与等变性）',
      en: '3D, time & worlds: shared multi-view & spatio-temporal consistency (invariance & equivariance)' }
  ];
  T.problems = [
    { id: 'recognition', lane: 'perception', group: '2d', posedYear: '1989 / 2012', consistency: false,
      zh: { short: '图像识别', question: '机器如何从像素矩阵中读懂边缘、形状与物体？',
        posed: '1989 早期 CNN 提出卷积核共享权重；2012 AlexNet 用 GPU 引爆千类照片分类；2017 Transformer 与 2020 ViT 改用图块注意力。',
        evolution: '从手写数字走向通用视觉骨干（VGG → ViT），持续优化表征深度、全局视野与准确率，成为风格迁移与分割的共用特征底座。',
        bridge: '识别网络提取的多层特征直接催生了 DeepDream、神经风格迁移与现代分割骨干。' },
      en: { short: 'Recognition', question: 'How do machines read edges, shapes and objects from pixels?',
        posed: '1989 CNNs shared filters across positions; 2012 AlexNet scaled to photo classification on GPUs; 2020 ViT applied Transformer attention to image patches.',
        evolution: 'Evolved from handwritten digits to general backbones (VGG → ViT), improving depth, global context and reuse across synthesis and segmentation.',
        bridge: 'Features learned by classifiers directly enabled DeepDream, neural style transfer and modern segmentation backbones.' } },
    { id: 'segmentation', lane: 'perception', group: '2d', posedYear: '2015', consistency: false,
      zh: { short: '检测与分割', question: '如何定位画面里的每个物体，并沿精确边缘把它切出来？',
        posed: '2015 YOLO 提出单次前馈实时框选物体；2017 Mask R-CNN 为每个实例描出像素蒙版；2023 SAM 提出通用提示式分割。',
        evolution: '从粗边界框 → 逐实例轮廓 → 摆脱固定类别表的点框任意选区 → 2024 SAM 2 加入跨帧记忆追踪视频物体，持续降标注成本并稳边缘。',
        bridge: '精确的物体选区是局部修图、视频抠像与场景对象级编辑的基础设施。' },
      en: { short: 'Segmentation', question: 'How to locate every object in a frame and isolate its exact outline?',
        posed: '2015 YOLO introduced single-pass real-time detection; 2017 Mask R-CNN added per-instance masks; 2023 SAM introduced promptable zero-shot segmentation.',
        evolution: 'Progressed from rough boxes to instance masks, open-world prompt masks, and SAM 2 video tracking—cutting annotation cost and stabilizing edges.',
        bridge: 'Clean object masks underpin local editing, video rotoscoping and object-level scene manipulation.' } },
    { id: 'image-gen', lane: 'generation', group: '2d', posedYear: '2013–2015', consistency: false,
      zh: { short: '图像生成', question: '怎样从几笔线条、噪声或参考图出发生成图像？',
        posed: '能量模型给图像评分。2013 年的 VAE 学习压缩和重建图像，2014 年的 GAN 让两个网络一起训练，2015 年的扩散模型学习逆转加噪过程。',
        evolution: 'Sketch-RNN 逐笔续画。BigGAN 直接生成更大的图。EBM 采样沿着能量下降的方向调整像素。NCSN 学习不同噪声水平下调整的方向，DDPM 把这个问题和逐步去噪联系起来。',
        bridge: 'VAE 潜空间、VQ-VAE 离散码本与 DiT 架构向上支撑了文生图、视频生成与世界模型。' },
      en: { short: 'Image Gen', question: 'How can we generate an image from a few strokes, noise or a reference?',
        posed: 'Energy models score images. VAEs learned to compress and reconstruct images in 2013. GANs trained two networks together in 2014. Diffusion models learned to reverse the addition of noise in 2015.',
        evolution: 'Sketch-RNN continues a drawing stroke by stroke. BigGAN generates larger images. EBM sampling follows energy gradients. NCSN learns directions at several noise levels. DDPM connects these estimates to denoising.',
        bridge: 'VAE latents, VQ-VAE tokens and DiT backbones later powered text-to-image, video models and world models.' } },
    { id: 'image-to-text', lane: 'language', group: 'language', posedYear: '2013 / 2021', consistency: false,
      zh: { short: '图像文字化', question: '语言模型怎样从续写文字，学到看图回答问题？',
        posed: 'GPT-1 和 GPT-2 学习续写，BERT 根据前后文填空。GPT-3 能照着示例回答，用 ChatGPT 还能接着追问。与此同时，DeViSE 将图像与词义联系起来，CLIP 给图文配对打分。',
        evolution: 'Flamingo 连接视觉与语言模型。LLaVA 把 CLIP 的图像特征送进 Vicuna。GPT-4V 能看图问答，GPT-4o 还能结合声音。Gemini 1.5 可读长视频，Google Project Astra 能回忆镜头刚扫过的物件。',
        bridge: 'CLIP 的匹配分数能引导生成图像。到 2026 年，OpenAI GPT-6 Astra 还能检查 Blender 渲染结果，再改脚本调整画面。' },
      en: { short: 'Image→Text', question: 'How did language models go from completing text to answering questions about images?',
        posed: 'GPT-1 and GPT-2 continued text. BERT filled gaps using both sides. GPT-3 followed examples and ChatGPT handled follow-ups. In parallel, DeViSE linked pictures to words and CLIP scored image–text pairs.',
        evolution: 'Flamingo joined vision and language models. LLaVA passed CLIP image features to Vicuna. GPT-4V could answer visual questions and GPT-4o added audio. Gemini 1.5 handled long videos and Google Project Astra recalled recent camera views.',
        bridge: 'CLIP scores can guide image generation. In 2026 OpenAI GPT-6 Astra reviewed Blender renders and edited the script to change the image.' } },
    { id: 'text-to-image', lane: 'language', group: 'language', posedYear: '2021', consistency: false,
      zh: { short: '文生图', question: '如何仅凭自然语言描述直接生成、扩展并精准修改图像？',
        posed: '2021 VQGAN + CLIP 首次用文字匹配分数迭代引导画图；2022 DALL·E 2 与开源 Stable Diffusion 将文字条件直接嵌入扩散去噪。',
        evolution: '从分钟级逐图优化演化为秒级本地开源出图、长卷扩图（Outpainting），再走向 2025 原生对话改图与图内中英文精准排版（GPT-4o Image / Qwen-Image-Edit）。',
        bridge: '文字条件极大降低了视觉创作门槛，但也暴露了纯靠提示词难以锁定精确建筑构图的局限，进而催生控制线路。' },
      en: { short: 'Text→Image', question: 'How to generate, extend and edit images directly from language prompts?',
        posed: '2021 VQGAN + CLIP steered images via CLIP scores; 2022 DALL·E 2 and open-weights Stable Diffusion integrated text conditioning directly into diffusion.',
        evolution: 'Progressed from slow per-image optimization to fast local open weights, panoramic outpainting, and native conversational editing with accurate typography (GPT-4o Image / Qwen-Image-Edit).',
        bridge: 'Text prompts lowered the barrier to image creation, while exposing the need for explicit spatial and style control.' } },
    { id: 'control', lane: 'generation', group: 'language', posedYear: '2016 / 2021', consistency: false,
      zh: { short: '可控与定制', question: '如何摆脱随机抽卡，用线稿构图与少量个人作品控制结果？',
        posed: '2016 pix2pix 提出草图条件转译；2017 CycleGAN 用循环一致性打破成对数据门槛；2021 LoRA 提出低秩微调；2023 ControlNet 将线稿与深度接入扩散模型。',
        evolution: '把“重训大模型”降本为“冻结底座 + 可插拔条件模块”（LineArt + 自训 LoRA + img2img），让设计师用十张照片或一组轴测图稳定复现个人语汇。',
        bridge: '让生成模型从不可控的灵感玩具，变成能融入建筑与设计工作室流程的可控工具。' },
      en: { short: 'Control', question: 'How to steer layout with sketches and adapt style from a small personal set?',
        posed: '2016 pix2pix mapped sketches to photos; 2017 CycleGAN removed paired-data requirements; 2021 LoRA introduced lightweight adapters; 2023 ControlNet added spatial conditions.',
        evolution: 'Replaced costly retraining with frozen backbones plus plug-in adapters (LineArt + personal LoRA + img2img), stabilizing layout and personal visual language.',
        bridge: 'Turned unpredictable sampling into a controllable part of architectural and studio workflows.' } },
    { id: 'depth-3d', lane: 'spatial', group: 'spatiotemporal', posedYear: '2006 / 2016 / 2018', consistency: true,
      zh: { short: '深度与三维', question: '如何从二维图像恢复远近深度、多视角重建或直接生成三维形体？',
        posed: '三条破题路径汇流：2006 Photo Tourism / 2016 COLMAP（多图匹配重建点云）、2016 3D-GAN / PointNet（三维体素与点云）、2018 MegaDepth（单图相对深度）。',
        evolution: '围绕速度、可编辑性与最少输入图演进：DeepSDF → NeRF → Instant-NGP 提速 / DreamFusion 文生 3D → 3DGS 实时渲染 → Depth Anything 提稳 → LRM / DUSt3R / TripoSR 秒级单图出网格 → TRELLIS / VGGT / Marble / Atlas。',
        consistencyNote: '多图一致性（不变性与等变性）要求同一物体换角度后几何不变、投影随相机位姿等变。P30 拍摄时猫一直在动，这次 3DGS 没能收敛。' },
      en: { short: 'Depth & 3D', question: 'How to infer depth, reconstruct 3D scenes from photos, or generate 3D forms?',
        posed: 'Three roots converge: 2006 Photo Tourism / 2016 COLMAP (multi-view SfM), 2016 3D-GAN / PointNet (volumetric & point 3D), and 2018 MegaDepth (monocular depth).',
        evolution: 'Optimized for speed, editability and fewer views: DeepSDF → NeRF → Instant-NGP / DreamFusion → real-time 3DGS → Depth Anything → feedforward LRM / DUSt3R / TripoSR → unified TRELLIS / VGGT / Marble / Atlas.',
        consistencyNote: 'Multi-view consistency assumes fixed geometry and projections that change with camera pose. The moving cat on P30 breaks this assumption.' } },
    { id: 'video', lane: 'time', group: 'spatiotemporal', posedYear: '2015–2016', consistency: true,
      zh: { short: '视频生成', question: '如何让生成的图像跨越时间轴连贯运动，而不是逐帧闪烁变形？',
        posed: '2015 年的 FlowNet 学习估计位移。2016 年的视频风格迁移用光流对齐笔触。后续的多帧方法结合了 FlowNet 2.0 和前馈风格迁移。',
        evolution: '《Masterpiece》结合逐帧处理和特效合成。Imagen Video 与 Sora 在时间和空间上联合生成，Sora 用 DiT 处理时空图块。Diffusion Forcing 可以逐段续写。海螺和 Veo 3.1 用于观察尺度与镜头稳定性。Wan2.1、混元视频 1.5、LTX-2.3 和 MiniMax H3 都有公开权重，后两者还可以同时生成声音。',
        consistencyNote: '跨帧与跨镜头一致性（不变性与等变性）要求物体与服装在运动、遮挡重现和切镜后保持同一身份。P43 东京街景的裤腿与红衣饰纹正是典型失稳处。' },
      en: { short: 'Video Gen', question: 'How to generate coherent motion across time instead of frame-by-frame flicker?',
        posed: 'FlowNet learned motion in 2015. Video style transfer used optical flow to align strokes in 2016. The later multi-frame approach combined FlowNet 2.0 with feed-forward stylization.',
        evolution: 'Masterpiece combines frame processing and VFX. Imagen Video and Sora generate across space and time, with Sora applying DiT to spacetime patches. Diffusion Forcing supports streaming. Compare scale and shot stability in Hailuo and Veo 3.1. Wan2.1, HunyuanVideo 1.5, LTX-2.3 and MiniMax H3 have public weights. The last two generate sound as well.',
        consistencyNote: 'Objects and clothing should keep their identity through movement, occlusion and cuts. Look at the trouser legs and red fabric in Tokyo Walk on P43.' } },
    { id: 'world', lane: 'world', group: 'spatiotemporal', posedYear: '2018', consistency: true,
      zh: { short: '世界模型', question: '如何在动作与指令引导下实时模拟环境，并闭环调用工具建造空间？',
        posed: '2018 World Models 提出压缩视觉状态并预测“动作→下一帧”；2019 Dreamer 在想象轨迹中规划；2023 RT-2 将动作编为 Token；2024 Genie / V-JEPA 推向交互模拟与特征预测。',
        evolution: '核心优化聚焦实时交互、长时空间记忆、声画同步与状态可靠：V-JEPA 2、Genie 3/4、LingBot 2、HappyOyster、Cosmos，以及 2026 可编程世界模型 / Matrix-Game 4.0 / GPT-6 Astra + Blender（用代码或引擎守住状态）。',
        consistencyNote: '动作条件下的长时等变与记忆：转身离开再回头，墙上的蓝漆（Genie 3）与尽头红拱（LingBot 2）仍在原处；或交由代码/引擎维持精确状态（Astra + Blender）。' },
      en: { short: 'World Models', question: 'How to simulate interactive worlds in real time under actions & instructions—and build with tools?',
        posed: '2018 World Models predicted action-conditioned latent transitions; 2019 Dreamer planned in imagination; 2023 RT-2 tokenized actions; 2024 Genie & V-JEPA scaled interactive simulation.',
        evolution: 'Optimized for real-time latency, spatial memory, audio sync and reliable state: V-JEPA 2, Genie 3/4, LingBot 2, HappyOyster, Cosmos, and 2026 hybrid/tool loops (Programmable World Model, Matrix-Game 4.0, GPT-6 Astra + Blender).',
        consistencyNote: 'Action-conditioned equivariance & persistence: turning away and looking back must preserve painted marks (Genie 3) and arches (LingBot 2)—or delegate state to code/engines (Astra + Blender).' } }
  ];

  // P51–52 can explore topics beyond the nine questions on the P50 case map.
  T.indexTopics = T.problems.concat({
    id: 'duplex', lane: 'sound', posedYear: '2024',
    zh: { short: '全双工交互', question: '助手说话、看图或拖动窗口时，你说「停一下，往左挪」，它能听见并调整动作吗？' },
    en: { short: 'Full duplex', question: 'While replying or dragging a window, can the assistant hear “stop, move left” and adjust its action?' }
  });

  // id:o = the question is first posed here. id:e = later optimization.
  // A trailing * marks work that relies on multi-view or spatio-temporal consistency.
  const tracks = {
    duplex: 'moshi:o freeze-omni:e ellsa:e personaplex:e minicpm-o-45:e gpt-live:e skydive:e gpt-live-12:e skydive-neo:e',
    recognition: 'cnn-lenet:o lenet5:e alexnet:o vgg:e transformer:o vit:o siglip2:e',
    segmentation: 'unet:o yolo:o mask-rcnn:o sam:o sam2:e* sa2va:e* sam3:e* sam31:e*',
    'image-gen': 'ebm-framework:e vae:o gan:o diffusion-2015:o deepdream:o nst:o dcgan:e ffn-style:e srgan:o sketch-rnn:e archive-dreaming:e vqvae:o biggan:e stylegan:e energy-model:e ncsn:e ddpm:e ldm:e flow-matching:e moma-unsupervised:e dit-flow:e cai:e rae:e',
    'image-to-text': 'devise:o gpt1:e bert:e gpt2:e gpt3:e clip:o chatgpt-flamingo:o chatgpt:e llava:e gpt4v:e gemini:e gemini15:e gpt4o-gemini15:e project-astra:e gpt-63-astra:e deepseek-r1:e o3:e qwen3-vl:e qwen38:e gemini4-neon:e',
    'text-to-image': 'vqgan-clip:o dalle-2:e stable-diffusion:e gpt-image-native:e qwen-image:e qwen-image-edit:e nano-pro:e flux-klein:e images-2:e',
    control: 'pix2pix:o cyclegan:o lora:o lora-sd:e controlnet-lora:o codex-agent:e qwen-coder-next:e qwen-layered:e nano-3:e',
    'depth-3d': 'photo-tour:o* colmap:e* 3d-gan:o pointnet:o megadepth-depth:o deepsdf:o nerf:o* instant-ngp:e* dreamfusion:o* 3dgs:e* lrm-dust3r:o* dust3r:e* depth-anything:e triposr:e* trellis:e* hunyuan3d-2:e* vggt:e* marble-atlas:e* atlas:e* meshy-75:e* tripo-h35:e* martel:e* anysplat:e* 4dgt:e* sharp:e* vggt-omega:e* tracks-4dgs:e* da3-base:e* trellis-2:e*',
    video: 'flownet:o* video-style:o* flownet-2:e* fast-video-style:e* imagen-video:o* sora:o* diffusion-forcing:e* seedance-1:e* veo-3-1:e* seedance-2:e* hidream-video-11:e* wan22:e* sora-2:e* kling4:e* wan21:e* hyvideo15:e* ltx23:e* minimax-h3:e*',
    world: 'deep-traffic:e world-models-2018:o* muzero:e* muzero-dreamer:o* rt2-vla:o* v-jepa:o* genie-1-3:o* cosmos-1-3:e* v-jepa-2:e* genie3:e* matrix-game-2:e* dreamer4:e* lingbot-happyoyster:e* leworldmodel:e* matrix-game-3:e* happyoyster:e* cosmos3:e* lingbot-world-2:e* astra-blender:o* hybrid-programmable:o* matrix-game-4:e* genie4:e* frameboy:e* hidream-a1:e* gemini-robotics:e* smolvla:e* sima2:e* oyster15:e*'
  };
  const records = new Map(T.nodes.map(n => [n.id, n]));
  for (const [problem, list] of Object.entries(tracks)) {
    for (const token of list.split(' ')) {
      const [id, flag] = token.split(':');
      const node = records.get(id);
      if (!node) throw new Error('Unknown timeline node ' + id);
      node.problem = problem;
      node.role = flag[0] === 'o' ? 'origin' : 'evolve';
      if (flag.endsWith('*')) node.consistency = true;
    }
  }
})();
