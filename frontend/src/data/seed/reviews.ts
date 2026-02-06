import { Review } from '@/types/api';
import { niches } from './niches';
import { users } from './users';
import { IMAGES } from './images';

const nicheMap = Object.fromEntries(niches.map(n => [n.slug, n]));
const userMap = Object.fromEntries(users.map(u => [u.id, u]));

export const reviews: Review[] = [
  {
    id: '1',
    title: 'The GMMK Pro Changed My Typing Experience Forever',
    body: `After years of using membrane keyboards, I finally took the plunge into the mechanical keyboard world with the GMMK Pro. The build quality is exceptional - the aluminum case feels premium and adds a satisfying weight to the desk.

The gasket mount system provides just the right amount of flex without being too bouncy. I paired it with Gateron Milky Yellow switches and the typing experience is smooth and buttery.

**Pros:**
- Excellent build quality
- Hot-swappable switches
- Great stock stabilizers
- Beautiful RGB lighting

**Cons:**
- Software could be better
- A bit heavy for portability

Overall, this is an incredible entry point into custom keyboards. Highly recommended for anyone looking to upgrade their typing experience.`,
    rating: 5,
    nicheId: '1',
    niche: nicheMap['mechanical-keyboards'],
    authorId: '1',
    author: userMap['1'],
    images: [IMAGES.niches.keyboards],
    video: {
      provider: 'youtube',
      videoId: 'dQw4w9WgXcQ',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    },
    verified: true,
    hidden: false,
    createdAt: '2024-02-15T10:30:00Z',
    updatedAt: '2024-02-15T10:30:00Z',
    commentCount: 24,
    likeCount: 156,
  },
  {
    id: '2',
    title: 'Ethiopian Yirgacheffe from Onyx Coffee - A Flavor Journey',
    body: `This single-origin Ethiopian Yirgacheffe from Onyx Coffee Lab is absolutely stunning. The moment you open the bag, you're hit with intense blueberry and jasmine aromatics.

**Tasting Notes:**
- Bright blueberry acidity
- Floral jasmine undertones
- Honey sweetness
- Clean, tea-like finish

I brewed this using a V60 with a 1:16 ratio at 200°F. The clarity in the cup is remarkable - each sip reveals new layers of complexity.

This is what specialty coffee is all about. If you're looking to explore the fruity, wine-like side of coffee, this is your gateway.`,
    rating: 5,
    nicheId: '2',
    niche: nicheMap['specialty-coffee'],
    authorId: '2',
    author: userMap['2'],
    images: [IMAGES.niches.coffee],
    verified: true,
    hidden: false,
    createdAt: '2024-02-14T14:20:00Z',
    updatedAt: '2024-02-14T14:20:00Z',
    commentCount: 18,
    likeCount: 203,
  },
  {
    id: '3',
    title: 'Pilot Custom 823 - The Perfect Daily Writer',
    body: `The Pilot Custom 823 has been my daily driver for over a year now, and it continues to impress me every time I uncap it.

**The Good:**
- Vacuum filling system holds a massive amount of ink
- 14k gold nib is buttery smooth
- Demonstrator body shows off your ink
- Perfect weight and balance

**The Not-So-Good:**
- Price point is steep for beginners
- Demonstrator can show ink staining over time

The fine nib I chose writes with incredible consistency. Whether I'm journaling, taking notes, or sketching, this pen delivers. The vacuum filler is satisfying to use and practical for long writing sessions.

If you're looking for a pen that can handle anything you throw at it, the 823 is worth every penny.`,
    rating: 5,
    nicheId: '3',
    niche: nicheMap['fountain-pens'],
    authorId: '4',
    author: userMap['4'],
    images: [IMAGES.niches.pens],
    verified: true,
    hidden: false,
    createdAt: '2024-02-13T09:15:00Z',
    updatedAt: '2024-02-13T09:15:00Z',
    commentCount: 31,
    likeCount: 178,
  },
  {
    id: '4',
    title: 'Sennheiser HD 650 - Still the Reference After All These Years',
    body: `The Sennheiser HD 650 has been around for nearly two decades, and there's a reason it's still considered a reference headphone in the audiophile community.

**Sound Signature:**
The HD 650 has a warm, smooth sound that's incredibly musical. The midrange is lush and forward, making vocals sound intimate and engaging. Bass is present but not overwhelming - it's tight and controlled.

**Comfort:**
These are some of the most comfortable headphones I've ever worn. The velour pads are soft, and the clamp force is just right for extended listening sessions.

**Pairing:**
They do benefit from a good amp. I'm running them through a Schiit Magni/Modi stack, and the improvement over my phone's headphone jack is night and day.

For anyone getting into audiophile headphones, the HD 650 (or its successor, the HD 6XX) is an essential experience.`,
    rating: 5,
    nicheId: '4',
    niche: nicheMap['audiophile-headphones'],
    authorId: '3',
    author: userMap['3'],
    images: [IMAGES.niches.headphones],
    video: {
      provider: 'youtube',
      videoId: 'dQw4w9WgXcQ',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    },
    verified: true,
    hidden: false,
    createdAt: '2024-02-12T16:45:00Z',
    updatedAt: '2024-02-12T16:45:00Z',
    commentCount: 42,
    likeCount: 234,
  },
  {
    id: '5',
    title: 'Shooting Portra 400 in Winter - A Love Letter',
    body: `Kodak Portra 400 has been my go-to film stock for years, but shooting it in winter light has given me a new appreciation for its versatility.

**What I Love:**
- The pastel color palette in overcast conditions
- Incredible latitude for exposure mistakes
- Skin tones that are always flattering
- Fine grain even when pushed to 800

I shot two rolls through my Contax G2 during a snowy weekend in Vermont. The results were magical - soft blues, warm highlights, and that distinctive Portra look that's impossible to replicate digitally.

**Tips for Winter Shooting:**
1. Meter for the shadows
2. Don't be afraid to overexpose by 1 stop
3. The golden hour lasts longer in winter - take advantage!

Film photography in winter requires patience, but the results are worth the frozen fingers.`,
    rating: 5,
    nicheId: '5',
    niche: nicheMap['film-photography'],
    authorId: '5',
    author: userMap['5'],
    images: [IMAGES.niches.cameras],
    verified: false,
    hidden: false,
    createdAt: '2024-02-11T11:30:00Z',
    updatedAt: '2024-02-11T11:30:00Z',
    commentCount: 15,
    likeCount: 89,
  },
  {
    id: '6',
    title: 'Monstera Deliciosa Care Guide - 2 Years of Growth',
    body: `Two years ago, I bought a small Monstera Deliciosa with just 3 leaves. Today, it's a stunning 4-foot specimen with fenestrated leaves that brighten my entire living room.

**My Care Routine:**
- **Light:** Bright indirect light from an east-facing window
- **Water:** Every 7-10 days, when top 2 inches are dry
- **Humidity:** 50-60% (I use a humidifier in winter)
- **Fertilizer:** Diluted liquid fertilizer monthly during growing season

**Key Lessons Learned:**
1. Don't overwater! Root rot is the #1 killer
2. A moss pole makes a huge difference for climbing
3. Patience is key - fenestrations come with maturity
4. Rotate the plant for even growth

The Monstera is the perfect statement plant for beginners. It's forgiving, fast-growing, and absolutely gorgeous.`,
    rating: 5,
    nicheId: '6',
    niche: nicheMap['indoor-plants'],
    authorId: '2',
    author: userMap['2'],
    images: [IMAGES.niches.plants],
    verified: true,
    hidden: false,
    createdAt: '2024-02-10T08:00:00Z',
    updatedAt: '2024-02-10T08:00:00Z',
    commentCount: 56,
    likeCount: 312,
  },
  {
    id: '7',
    title: 'My Sourdough Journey - From Starter to Perfect Loaf',
    body: `After 6 months of failed loaves, flat breads, and questionable starters, I finally cracked the code to consistent sourdough.

**The Game Changers:**
1. **Temperature control** - My starter thrives at 78°F
2. **Autolyse** - 1 hour minimum before adding starter
3. **Coil folds** - Gentler than stretch and fold
4. **Cold retard** - 12-16 hours in the fridge for flavor development

**My Current Recipe:**
- 80% bread flour
- 20% whole wheat
- 78% hydration
- 20% levain
- 2% salt

The ear, the crumb, the crust - it all came together once I stopped rushing the process. Sourdough teaches patience like nothing else.

Pro tip: Get a Dutch oven. It's the single best investment for home bread baking.`,
    rating: 4,
    nicheId: '7',
    niche: nicheMap['artisan-bread'],
    authorId: '9',
    author: userMap['9'],
    images: [IMAGES.niches.bread],
    verified: false,
    hidden: false,
    createdAt: '2024-02-09T13:45:00Z',
    updatedAt: '2024-02-09T13:45:00Z',
    commentCount: 28,
    likeCount: 145,
  },
  {
    id: '8',
    title: 'COSRX Snail Mucin - The Holy Grail for Hydration',
    body: `If there's one product that transformed my skin, it's the COSRX Advanced Snail 96 Mucin Power Essence. Yes, it's snail secretion. Yes, it works miracles.

**What It Does:**
- Intense hydration without heaviness
- Helps with texture and scarring
- Soothes irritated skin
- Plumps and adds glow

**How I Use It:**
After cleansing and toning, I apply 2-3 pumps to damp skin. The slightly sticky texture absorbs quickly and leaves skin bouncy and hydrated.

**Results After 3 Months:**
- Reduced redness
- Smoother texture
- Faster healing of breakouts
- Overall healthier-looking skin

At under $25, this is the best value in K-beauty. If you haven't tried snail mucin, you're missing out.`,
    rating: 5,
    nicheId: '8',
    niche: nicheMap['k-beauty-skincare'],
    authorId: '6',
    author: userMap['6'],
    images: [IMAGES.niches.skincare],
    verified: true,
    hidden: false,
    createdAt: '2024-02-08T17:20:00Z',
    updatedAt: '2024-02-08T17:20:00Z',
    commentCount: 67,
    likeCount: 423,
  },
  {
    id: '9',
    title: 'Manduka PRO Yoga Mat - 10 Years and Still Going Strong',
    body: `I bought my Manduka PRO mat a decade ago, and it's still my daily practice companion. This mat is built to last a lifetime.

**Why It's Worth the Investment:**
- **Durability:** Zero wear after 10 years of daily use
- **Grip:** Gets better with time and use
- **Cushioning:** 6mm thickness protects joints
- **Closed-cell surface:** No sweat absorption, easy to clean

**The Break-In Period:**
Fair warning - new Manduka PRO mats are slippery. It takes about 20-30 practices to break in. Use salt scrub to speed up the process.

**Sustainability:**
Manduka offers a lifetime guarantee and will recycle your mat when it finally gives out (though mine shows no signs of stopping).

If you practice regularly, the Manduka PRO is the last mat you'll ever need to buy.`,
    rating: 5,
    nicheId: '9',
    niche: nicheMap['yoga-meditation'],
    authorId: '2',
    author: userMap['2'],
    images: [IMAGES.niches.yoga],
    verified: true,
    hidden: false,
    createdAt: '2024-02-07T07:30:00Z',
    updatedAt: '2024-02-07T07:30:00Z',
    commentCount: 19,
    likeCount: 167,
  },
  {
    id: '10',
    title: 'Tree House Julius - The Perfect Hazy IPA',
    body: `Tree House Brewing's Julius is often called the gold standard of New England IPAs, and after finally getting my hands on some, I understand the hype.

**Appearance:**
Pours a beautiful hazy orange with a fluffy white head. This is what a NEIPA should look like.

**Aroma:**
Tropical fruit bomb - mango, papaya, and citrus explode from the glass. There's also a subtle dankness that adds complexity.

**Taste:**
Incredibly juicy and soft. The bitterness is present but restrained, letting the hop flavors shine. Notes of orange juice, peach, and a hint of vanilla.

**Mouthfeel:**
Creamy, full-bodied, and dangerously drinkable for 6.8% ABV.

The only downside? It's nearly impossible to get unless you make the pilgrimage to their brewery in Massachusetts. Worth the trip.`,
    rating: 5,
    nicheId: '10',
    niche: nicheMap['craft-beer'],
    authorId: '9',
    author: userMap['9'],
    images: [IMAGES.niches.beer],
    verified: false,
    hidden: false,
    createdAt: '2024-02-06T19:00:00Z',
    updatedAt: '2024-02-06T19:00:00Z',
    commentCount: 34,
    likeCount: 198,
  },
  {
    id: '11',
    title: 'Seiko Presage Cocktail Time - Affordable Elegance',
    body: `The Seiko Presage "Cocktail Time" proves that you don't need to spend thousands for a beautiful dress watch. This piece punches way above its price point.

**The Dial:**
The star of the show is the textured dial that catches light beautifully. The "Manhattan" version I have features a deep blue sunburst that shifts from navy to almost black depending on the angle.

**Movement:**
The 4R35 automatic movement is reliable and serviceable. It's not a Swiss chronometer, but it keeps time within acceptable tolerances (+/- 15 seconds per day).

**Wearing Experience:**
At 40.5mm, it wears perfectly on my 7-inch wrist. The curved lugs hug the wrist nicely, and the leather strap is surprisingly good for a stock option.

For under $400, this is the best dress watch value on the market. It looks like it costs three times the price.`,
    rating: 4,
    nicheId: '11',
    niche: nicheMap['luxury-watches'],
    authorId: '7',
    author: userMap['7'],
    images: [IMAGES.niches.watches],
    verified: true,
    hidden: false,
    createdAt: '2024-02-05T12:15:00Z',
    updatedAt: '2024-02-05T12:15:00Z',
    commentCount: 22,
    likeCount: 134,
  },
  {
    id: '12',
    title: 'Breville Barista Express - Home Espresso Made Easy',
    body: `The Breville Barista Express was my entry into home espresso, and two years later, it's still producing excellent shots every morning.

**What's Included:**
- Built-in conical burr grinder
- 15-bar Italian pump
- Steam wand for milk frothing
- All accessories to get started

**Learning Curve:**
Expect to waste some beans dialing in. The built-in grinder is good but not great - upgrading to a dedicated grinder improved my shots significantly.

**Daily Workflow:**
1. Grind fresh beans (18g dose)
2. Distribute and tamp
3. Pull shot (25-30 seconds for 36g output)
4. Steam milk if making lattes

**Pros:**
- All-in-one convenience
- Consistent results once dialed in
- Great value for the features

**Cons:**
- Grinder retention
- Small water tank
- Plastic portafilter handle

For anyone wanting to start their espresso journey without breaking the bank, the Barista Express is hard to beat.`,
    rating: 4,
    nicheId: '15',
    niche: nicheMap['home-espresso'],
    authorId: '1',
    author: userMap['1'],
    images: [IMAGES.niches.coffee],
    video: {
      provider: 'vimeo',
      videoId: '123456789',
      url: 'https://vimeo.com/123456789',
    },
    verified: true,
    hidden: false,
    createdAt: '2024-02-04T08:45:00Z',
    updatedAt: '2024-02-04T08:45:00Z',
    commentCount: 45,
    likeCount: 267,
  },
];

// Generate more reviews for pagination testing
const additionalReviews: Review[] = [];
for (let i = 13; i <= 30; i++) {
  const nicheIndex = (i - 1) % niches.length;
  const userIndex = (i - 1) % (users.length - 1);
  const niche = niches[nicheIndex];
  const user = users[userIndex];
  
  additionalReviews.push({
    id: String(i),
    title: `Review #${i} - ${niche.name} Experience`,
    body: `This is a sample review for ${niche.name}. The product/experience exceeded my expectations in many ways. I would highly recommend this to anyone interested in this niche.\n\nThe quality is outstanding and the value for money is excellent. I've been using this for several weeks now and continue to be impressed.`,
    rating: Math.floor(Math.random() * 2) + 4,
    nicheId: niche.id,
    niche: niche,
    authorId: user.id,
    author: user,
    images: [Object.values(IMAGES.niches)[nicheIndex % Object.values(IMAGES.niches).length]],
    verified: Math.random() > 0.5,
    hidden: false,
    createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
    commentCount: Math.floor(Math.random() * 50),
    likeCount: Math.floor(Math.random() * 200),
  });
}

export const allReviews = [...reviews, ...additionalReviews];
