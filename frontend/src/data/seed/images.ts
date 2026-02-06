// Generated images for the platform

export const IMAGES = {
  hero: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011791330_5ff158da.png',
  
  niches: {
    keyboards: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011804676_ea30a78b.jpg',
    coffee: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011822335_8c3e7c58.jpg',
    pens: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011842483_6567ba19.png',
    headphones: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011861598_6e28af69.png',
    cameras: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011880347_28e31ab8.png',
    plants: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011902661_fea47f26.jpg',
    bread: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011921559_47a47d01.png',
    skincare: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011935547_9d67f496.jpg',
    yoga: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011954851_0c5346ff.png',
    beer: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011970759_77a5b7ba.jpg',
    watches: 'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770011991925_f3737f72.png',
  },
  
  avatars: [
    'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770012019171_74c07b60.png',
    'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770012010197_b55dc1a3.jpg',
    'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770012019105_9ca27644.png',
    'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770012028750_b7fd1398.png',
    'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770012042352_0d183f40.jpg',
    'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770012057210_880cee6c.png',
    'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770012046623_b08cbed4.jpg',
    'https://d64gsuwffb70l.cloudfront.net/69803c369a94cf25c6e1bb1a_1770012045335_20826841.jpg',
  ],
};

export const getRandomAvatar = () => {
  return IMAGES.avatars[Math.floor(Math.random() * IMAGES.avatars.length)];
};
