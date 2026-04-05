import { ImageSourcePropType } from 'react-native';

export interface ArticleItem {
  id: string;
  title: string;
  category: string;
  image: string;
  preview: string;
  fullText: string;
}

export interface BodyTypeCard {
  id: string;
  label: string;
  traits: string;
  image: ImageSourcePropType;
  emoji: string;
}

export const BODY_TYPES: BodyTypeCard[] = [
  {
    id: 'ectomorph',
    label: 'Ectomorph',
    traits: 'Lean, fast metabolism, slender frame.',
    image: require('../../assets/images/ecto.png'),
    emoji: '🏃‍♂️',
  },
  {
    id: 'mesomorph',
    label: 'Mesomorph',
    traits: 'Muscular build, athletic, strong gains.',
    image: require('../../assets/images/meso.png'),
    emoji: '💪',
  },
  {
    id: 'endomorph',
    label: 'Endomorph',
    traits: 'Rounder shape, slower metabolism, power potential.',
    image: require('../../assets/images/endo.png'),
    emoji: '🧘',
  },
];

export const ARTICLES: ArticleItem[] = [
  {
    id: 'body-types',
    title: 'The 3 Body Types Explained',
    category: 'Basics',
    image: 'https://blog.mindvalley.com/wp-content/uploads/2019/02/endomorph_male_body.jpg',
    preview: 'Learn which body type you are and how to train, eat, and recover for your unique shape.',
    fullText: 'Ectomorphs tend to be lean and fast-metabolism individuals who may struggle to gain mass. Mesomorphs respond quickly to training and can build strength with a balanced routine. Endomorphs often carry more stored energy and benefit from structured nutrition and steady movement. The best plan is the one built for your natural structure, not a one-size-fits-all program.',
  },
  {
    id: 'hydration-fatigue',
    title: 'Hydration & Fatigue',
    category: 'Habits',
    image: 'https://i.pinimg.com/736x/51/1c/ed/511ced6c5efbf07575557d9ecfe26818.jpg',
    preview: 'Even slight dehydration can reduce focus, energy and workout output. Keep your fluids steady.',
    fullText: 'When you are even 2% dehydrated, your concentration, strength, and recovery suffer. The best habit is to sip water consistently throughout the day and pair it with meals. Add electrolytes after long workouts or hot days to replace lost minerals. Remember: thirst is not the most reliable signal, especially during exercise.',
  },
  {
    id: 'meal-timing',
    title: 'Meal Timing for Energy',
    category: 'Nutrition',
    image: 'https://media-cldnry.s-nbcnews.com/image/upload/newscms/2018_36/2559076/180907-stock-clock-plate-al-1655.jpg',
    preview: 'Timing your meals can keep energy stable and prevent the late-afternoon crash.',
    fullText: 'Eating a balanced meal every 3-4 hours helps maintain energy and avoid bingeing later. Start the day with protein, healthy fats, and fiber to support steady blood sugar. Pre-workout carbs fuel performance, while post-workout protein speeds recovery. Small adjustments in timing can transform how you feel across the day.',
  },
  {
    id: 'mindful-eating',
    title: 'Mindful Eating Habits',
    category: 'Wellness',
    image: 'https://www.groovycontent.com/wp-content/uploads/sites/28/2025/07/photo-1644704170910-a0cdf183649b-scaled-1024x683.jpg',
    preview: 'Slow down your meals and you will likely eat less while enjoying more flavor.',
    fullText: 'Mindful eating means paying attention to hunger cues and savoring every bite. When you eat slower, your brain has more time to register fullness, which reduces overeating. Focus on food texture, aroma, and taste rather than your phone or screen. This simple shift can make healthy choices easier and more satisfying.',
  },
  {
    id: 'sleep-recovery',
    title: 'Sleep & Recovery',
    category: 'Recovery',
    image: 'https://i.ytimg.com/vi/KnwNJRpcw7U/maxresdefault.jpg',
    preview: 'Quality sleep is the secret weapon behind muscle repair and energy reset.',
    fullText: 'Recovery starts in bed. Deep sleep releases growth hormones and helps muscles rebuild after training. Aim for consistent sleep schedules and a calm bedroom environment. Avoid screens before bed, keep the room cool, and try winding down with gentle stretches or breathing.',
  },
  {
    id: 'protein-power',
    title: 'Protein Power',
    category: 'Nutrition',
    image: 'https://chefwatermelon.com/wp-content/uploads/2026/03/3-24.webp',
    preview: 'Protein supports muscle, skin, hormones, and keeps hunger in check.',
    fullText: 'Protein is more than muscle food: it helps keep blood sugar stable and keeps you fuller longer. Choose lean meats, dairy, legumes, and plant proteins across meals. Spread intake evenly through the day to maximize repair and performance. If you train hard, aim for higher-protein options around your workouts.',
  },
  {
    id: 'cardio-vs-strength',
    title: 'Cardio vs Strength',
    category: 'Fitness',
    image: 'https://i.ytimg.com/vi/Rdt_MTDDydI/maxresdefault.jpg',
    preview: 'Both training styles matter. Find the right balance for your goals and recovery.',
    fullText: 'Cardio improves stamina, heart health, and calorie burn. Strength training builds muscle and lifts your resting metabolic rate. Together, they create a powerful fitness foundation. If you are not sure where to start, alternate cardio days with strength days and let your body recover between sessions.',
  },
  {
    id: 'healthy-snacks',
    title: 'Healthy Snack Ideas',
    category: 'Nutrition',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
    preview: 'Snack smart with protein and fiber to stay satisfied between meals.',
    fullText: 'A good snack combines protein, fiber, and healthy fats to keep hunger away. Think greek yogurt with nuts, apple slices with almond butter, or hummus and veggies. Avoid overly processed bars high in sugar, since they can trigger energy spikes and crashes. Smart snacking keeps your momentum strong all day.',
  },
  {
    id: 'posture-mobility',
    title: 'Posture & Mobility',
    category: 'Fitness',
    image: 'https://victoryspinalcarecape.com/wp-content/uploads/2023/06/Posture-and-Mobility.png',
    preview: 'Mobility work can improve daily comfort and make your workouts feel easier.',
    fullText: 'Tight hips, shoulders, and back muscles can limit your movement and cause pain. Gentle mobility drills before workouts help improve your range and reduce injury risk. Spend a few minutes each day stretching key areas, and you will notice better posture and easier exercise form. Flexibility is a strength-building tool, not just a warm-up luxury.',
  },
  {
    id: 'stress-weight',
    title: 'Stress & Weight',
    category: 'Wellness',
    image: 'https://www.synergywellnessandweightloss.com/wp-content/uploads/2023/12/Depositphotos_226421362_XL-1200x480.jpg',
    preview: 'Chronic stress affects hormones, sleep, and appetite. Managing it helps your fitness goals.',
    fullText: 'Stress raises cortisol, which can make your body hold onto fat and increase cravings. Mindfulness, breathing exercises, and short walks can lower stress and support your metabolism. Think of stress management as part of your training plan, not a separate task. The calmer you feel, the easier it is to stay consistent.',
  },
  {
    id: 'gut-health',
    title: 'Gut Health Basics',
    category: 'Nutrition',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
    preview: 'A happy gut supports digestion, immunity, and energy levels.',
    fullText: 'Gut health is built on fiber, fermented foods, and hydration. Vegetables, whole grains, and yogurt help your microbiome thrive. Avoid too much sugar and ultra-processed foods, which can disrupt gut balance. Strong digestion makes every meal more effective for your goals.',
  },
  {
    id: 'habit-streaks',
    title: 'Building Habit Streaks',
    category: 'Habits',
    image: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=900&q=80',
    preview: 'Small daily wins add up. Start with one easy habit and keep it going.',
    fullText: 'Consistency beats intensity when it comes to lasting change. Choose a simple habit like drinking water first thing or walking after dinner. Track your streak and celebrate 5, 10, and 20 day wins. Habit momentum makes healthier choices feel automatic over time.',
  },
  {
    id: 'home-workouts',
    title: 'Easy Home Workouts',
    category: 'Fitness',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
    preview: 'Effective training doesn’t require a gym. Bodyweight and simple equipment can still build strength.',
    fullText: 'A great home workout can include squats, lunges, push-ups, planks, and kettlebell swings. Focus on movement quality and keep rest periods short for conditioning. No equipment? Use stairs, chairs, and water bottles to add challenge. Daily consistency is the real secret, not fancy gear.',
  },
  {
    id: 'stretching-routine',
    title: 'Stretching Routine',
    category: 'Recovery',
    image: 'https://nexnews.org/_next/image?url=https:%2F%2Fapp.nexnews.org%2Fpublic%2Fuploads%2Fpost%2Fstretching-exercises_1736169622408416814.webp&w=1200&q=75',
    preview: 'A quick daily stretch routine can improve flexibility and reduce pain.',
    fullText: 'Take 10 minutes each morning to move through full-body stretches. Focus on hips, spine, shoulders, and hamstrings. Stretching improves circulation and helps your workouts feel better. Keep the movements easy, and breathe deeply as you lengthen muscles.',
  },
  {
    id: 'heart-rate-zones',
    title: 'Heart Rate Zones',
    category: 'Fitness',
    image: 'https://run-cdn.outsideonline.com/wp-content/uploads/2025/01/sized-for-WP-15.png?width=3840&auto=webp&quality=75&fit=cover',
    preview: 'Understanding your heart rate helps you train smarter and avoid overdoing it.',
    fullText: 'Zone 1 is easy recovery pace, while Zone 2 builds endurance and fat burn. Zone 3 raises cardio strength, and zones 4-5 are for shorter, intense efforts. Use a heart rate monitor or perceived exertion to guide your workouts. Training with zones helps you target the right energy system.',
  },
  {
    id: 'plant-protein',
    title: 'Plant-Based Protein',
    category: 'Nutrition',
    image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=900&q=80',
    preview: 'Plant protein can be powerful when you combine the right sources.',
    fullText: 'Beans, lentils, tofu, tempeh, and quinoa are excellent plant-based proteins. Pair grains with beans or add nuts and seeds to make complete meals. Plant protein supports recovery and is gentle on digestion. Use a variety of sources to keep meals exciting and nutritious.',
  },
  {
    id: 'office-fitness',
    title: 'Office Fitness Tips',
    category: 'Habits',
    image: 'https://tse1.mm.bing.net/th/id/OIP.qS77EuHl2s791sHwJ2qvSAHaDj?rs=1&pid=ImgDetMain&o=7&rm=3',
    preview: 'Sitting all day? Simple stretches and walks can keep your body moving.',
    fullText: 'Set a timer to stand up every 45 minutes and walk for a few minutes. Desk stretches for the neck, shoulders, and hips help counteract stiffness. Keep a water bottle at your desk to encourage hydration. Small movement breaks add up and keep your energy higher.',
  },
  {
    id: 'meal-prep-basics',
    title: 'Meal Prep Basics',
    category: 'Nutrition',
    image: 'https://fitmencook.com/wp-content/uploads/2023/03/meal-prep-for-the-week.jpg',
    preview: 'Meal prep saves time and helps you stick with healthier choices.',
    fullText: 'Choose one day to cook proteins, chop veggies, and portion meals. Store food in reusable containers so meals are ready to grab. Plan one or two recipes that can be reused in different ways. When food is prepped, you are less likely to reach for fast, unhealthy options.',
  },
  {
    id: 'walking-benefits',
    title: 'Walking Benefits',
    category: 'Fitness',
    image: 'https://tse1.mm.bing.net/th/id/OIF.XIEC8s4nYyC0X1TmshjdAA?rs=1&pid=ImgDetMain&o=7&rm=3',
    preview: 'Walking is one of the easiest full-body habits you can build.',
    fullText: 'A daily walk boosts circulation, improves mood, and burns calories. It requires no equipment and can be done anywhere. If you are short on time, split it into two 15-minute walks. Walking consistently is a powerful foundation for better health.',
  },
  {
    id: 'confidence-fitness',
    title: 'Confidence Through Fitness',
    category: 'Wellness',
    image: 'https://gymnstrength.com/wp-content/uploads/2025/03/boosting_confidence_through_fitness.jpg',
    preview: 'Small wins in the gym or kitchen build real confidence fast.',
    fullText: 'Confidence grows when you show up and keep improving. Celebrate consistency, not perfection. Focus on actions like choosing a healthy snack or pushing an extra rep. Every choice is proof that you can move closer to your goals.',
  },
];

export interface VideoItem {
  id: string;
  title: string;
  thumbnail: string;
  url: string;
  duration: string;
}

export const VIDEOS: VideoItem[] = [
  {
    id: 'yoga-basics',
    title: '10-Minute Yoga for Beginners',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.youtube.com/watch?v=v7AYKMP6rOE',
    duration: '10 min',
  },
  {
    id: 'hiit-workout',
    title: 'HIIT Cardio Blast',
    thumbnail: 'https://images.unsplash.com/photo-1517963628607-235ccdd5476c?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.youtube.com/watch?v=ml6cT4AZdqI',
    duration: '15 min',
  },
  {
    id: 'morning-stretch',
    title: 'Full Body Morning Stretch',
    thumbnail: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.youtube.com/watch?v=g_tea8ZNk5A',
    duration: '12 min',
  },
  {
    id: 'meditation',
    title: 'Guided Meditation for Stress Relief',
    thumbnail: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.youtube.com/watch?v=inpok4MKVLM',
    duration: '10 min',
  },
  {
    id: 'running-tips',
    title: 'Running for Beginners',
    thumbnail: 'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.youtube.com/watch?v=kVnyY17VS9Y',
    duration: '14 min',
  },
  {
    id: 'bodyweight-workout',
    title: 'No Equipment Full Body Workout',
    thumbnail: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.youtube.com/watch?v=UItWltVZZmE',
    duration: '25 min',
  },
  {
    id: 'breathwork',
    title: 'Breathwork for Energy & Focus',
    thumbnail: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.youtube.com/watch?v=tybOi4hjZFQ',
    duration: '8 min',
  },
];
