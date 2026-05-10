const { db } = require('./config/firebase');
const fs = require('fs');
const path = require('path');

const seedProducts = async () => {
  const products = [
    // Whey Protein
    {
      name: "MuscleBlaze Biozyme Whey Protein",
      brand: "MuscleBlaze",
      category: "Whey Protein",
      size: "1 kg",
      price: 2499,
      oldPrice: 2999,
      discount: 17,
      rating: 4.5,
      reviews: 1250,
      stock: 50,
      description: "Premium whey protein with enhanced absorption",
      images: ["https://example.com/muscleblaze-whey.jpg"],
      nutrition: {
        protein: "25g per serving",
        calories: "120 kcal",
        carbs: "3g",
        fat: "1.5g"
      }
    },
    {
      name: "ON Gold Standard Whey",
      brand: "Optimum Nutrition",
      category: "Whey Protein",
      size: "2 kg",
      price: 4999,
      oldPrice: 5999,
      discount: 17,
      rating: 4.7,
      reviews: 2100,
      stock: 30,
      description: "World's best-selling whey protein",
      images: ["https://example.com/on-gold-standard.jpg"],
      nutrition: {
        protein: "24g per serving",
        calories: "120 kcal",
        carbs: "3g",
        fat: "1g"
      }
    },
    {
      name: "Dymatize Elite Whey Protein",
      brand: "Dymatize",
      category: "Whey Protein",
      size: "2.3 kg",
      price: 4499,
      oldPrice: 5499,
      discount: 18,
      rating: 4.4,
      reviews: 890,
      stock: 25,
      description: "High-quality whey protein with great taste and mixability",
      images: ["https://example.com/dymatize-elite.jpg"],
      nutrition: {
        protein: "25g per serving",
        calories: "110 kcal",
        carbs: "2g",
        fat: "1g"
      }
    },
    // Isolate
    {
      name: "Dymatize ISO100 Whey Isolate",
      brand: "Dymatize",
      category: "Isolate",
      size: "1.6 kg",
      price: 5999,
      oldPrice: 6999,
      discount: 14,
      rating: 4.6,
      reviews: 890,
      stock: 25,
      description: "Hydrolyzed whey protein isolate with 25g protein per serving",
      images: ["https://example.com/dymatize-iso100.jpg"],
      nutrition: {
        protein: "25g per serving",
        calories: "110 kcal",
        carbs: "1g",
        fat: "0.5g"
      }
    },
    {
      name: "MuscleBlaze Whey Isolate",
      brand: "MuscleBlaze",
      category: "Isolate",
      size: "1 kg",
      price: 3299,
      oldPrice: 3999,
      discount: 18,
      rating: 4.3,
      reviews: 650,
      stock: 40,
      description: "Pure whey protein isolate for lean muscle building",
      images: ["https://example.com/muscleblaze-isolate.jpg"],
      nutrition: {
        protein: "26g per serving",
        calories: "105 kcal",
        carbs: "1g",
        fat: "0.5g"
      }
    },
    // Creatine
    {
      name: "MuscleBlaze Creatine Monohydrate",
      brand: "MuscleBlaze",
      category: "Creatine",
      size: "100g",
      price: 399,
      oldPrice: 499,
      discount: 20,
      rating: 4.4,
      reviews: 1800,
      stock: 100,
      description: "Pure creatine monohydrate for muscle strength and power",
      images: ["https://example.com/muscleblaze-creatine.jpg"],
      nutrition: {
        creatine: "5g per serving",
        calories: "0 kcal"
      }
    },
    {
      name: "ON Creatine Powder",
      brand: "Optimum Nutrition",
      category: "Creatine",
      size: "300g",
      price: 1299,
      oldPrice: 1599,
      discount: 19,
      rating: 4.5,
      reviews: 1200,
      stock: 60,
      description: "Micronized creatine monohydrate for better absorption",
      images: ["https://example.com/on-creatine.jpg"],
      nutrition: {
        creatine: "5g per serving",
        calories: "0 kcal"
      }
    },
    // Mass Gainer
    {
      name: "MuscleBlaze Mass Gainer",
      brand: "MuscleBlaze",
      category: "Mass Gainer",
      size: "1 kg",
      price: 899,
      oldPrice: 1099,
      discount: 18,
      rating: 4.3,
      reviews: 650,
      stock: 40,
      description: "High-calorie mass gainer for weight gain and bulking",
      images: ["https://example.com/muscleblaze-mass-gainer.jpg"],
      nutrition: {
        calories: "500 kcal per serving",
        protein: "25g",
        carbs: "75g",
        fat: "5g"
      }
    },
    {
      name: "Dymatize Super Mass Gainer",
      brand: "Dymatize",
      category: "Mass Gainer",
      size: "2.4 kg",
      price: 3499,
      oldPrice: 4299,
      discount: 19,
      rating: 4.2,
      reviews: 420,
      stock: 35,
      description: "Premium mass gainer with high protein content",
      images: ["https://example.com/dymatize-mass-gainer.jpg"],
      nutrition: {
        calories: "520 kcal per serving",
        protein: "26g",
        carbs: "78g",
        fat: "4g"
      }
    },
    // Pre-workout
    {
      name: "MuscleBlaze Pre Workout",
      brand: "MuscleBlaze",
      category: "Pre-workout",
      size: "250g",
      price: 1299,
      oldPrice: 1599,
      discount: 19,
      rating: 4.2,
      reviews: 420,
      stock: 35,
      description: "Energy booster for intense workouts with caffeine and beta-alanine",
      images: ["https://example.com/muscleblaze-pre-workout.jpg"],
      nutrition: {
        caffeine: "200mg per serving",
        betaAlanine: "2g"
      }
    },
    {
      name: "ON Amino Energy",
      brand: "Optimum Nutrition",
      category: "Pre-workout",
      size: "270g",
      price: 1799,
      oldPrice: 2199,
      discount: 18,
      rating: 4.3,
      reviews: 580,
      stock: 45,
      description: "Essential amino acids with natural energizers",
      images: ["https://example.com/on-amino-energy.jpg"],
      nutrition: {
        caffeine: "100mg per serving",
        aminoAcids: "5g"
      }
    },
    // EAA/BCAA
    {
      name: "MuscleBlaze BCAA",
      brand: "MuscleBlaze",
      category: "EAA/BCAA",
      size: "200g",
      price: 1199,
      oldPrice: 1399,
      discount: 14,
      rating: 4.1,
      reviews: 380,
      stock: 45,
      description: "Branched chain amino acids for muscle recovery",
      images: ["https://example.com/muscleblaze-bcaa.jpg"],
      nutrition: {
        leucine: "2.5g per serving",
        isoleucine: "1.25g",
        valine: "1.25g"
      }
    },
    {
      name: "Dymatize BCAA Complex",
      brand: "Dymatize",
      category: "EAA/BCAA",
      size: "200g",
      price: 1499,
      oldPrice: 1799,
      discount: 17,
      rating: 4.0,
      reviews: 290,
      stock: 50,
      description: "Complete BCAA formula with electrolytes",
      images: ["https://example.com/dymatize-bcaa.jpg"],
      nutrition: {
        leucine: "2.5g per serving",
        isoleucine: "1.25g",
        valine: "1.25g"
      }
    },
    // Fat Burner
    {
      name: "MuscleBlaze Fat Burner",
      brand: "MuscleBlaze",
      category: "Fat Burner",
      size: "90 capsules",
      price: 1499,
      oldPrice: 1799,
      discount: 17,
      rating: 4.0,
      reviews: 290,
      stock: 60,
      description: "Thermogenic fat burner with green tea and caffeine",
      images: ["https://example.com/muscleblaze-fat-burner.jpg"],
      nutrition: {
        greenTea: "500mg per serving",
        caffeine: "100mg"
      }
    },
    {
      name: "ON Green Tea Fat Burner",
      brand: "Optimum Nutrition",
      category: "Fat Burner",
      size: "90 capsules",
      price: 1699,
      oldPrice: 1999,
      discount: 15,
      rating: 3.9,
      reviews: 240,
      stock: 40,
      description: "Natural fat burner with green tea extract",
      images: ["https://example.com/on-fat-burner.jpg"],
      nutrition: {
        greenTeaExtract: "400mg per serving",
        caffeine: "30mg"
      }
    },
    // Multivitamins
    {
      name: "MuscleBlaze Multivitamin",
      brand: "MuscleBlaze",
      category: "Multivitamins",
      size: "90 tablets",
      price: 799,
      oldPrice: 999,
      discount: 20,
      rating: 4.3,
      reviews: 520,
      stock: 70,
      description: "Complete multivitamin for fitness enthusiasts",
      images: ["https://example.com/muscleblaze-multivitamin.jpg"],
      nutrition: {
        vitaminA: "5000 IU",
        vitaminC: "90mg",
        vitaminD: "400 IU"
      }
    },
    {
      name: "ON Opti-Men",
      brand: "Optimum Nutrition",
      category: "Multivitamins",
      size: "90 tablets",
      price: 1999,
      oldPrice: 2399,
      discount: 17,
      rating: 4.4,
      reviews: 680,
      stock: 55,
      description: "Comprehensive multivitamin for active men",
      images: ["https://example.com/on-opti-men.jpg"],
      nutrition: {
        vitaminA: "10000 IU",
        vitaminC: "300mg",
        vitaminD: "400 IU"
      }
    },
    // Omega 3
    {
      name: "MuscleBlaze Omega 3",
      brand: "MuscleBlaze",
      category: "Omega 3",
      size: "60 softgels",
      price: 699,
      oldPrice: 899,
      discount: 22,
      rating: 4.4,
      reviews: 340,
      stock: 55,
      description: "Fish oil omega 3 supplement for heart and joint health",
      images: ["https://example.com/muscleblaze-omega3.jpg"],
      nutrition: {
        epa: "180mg per serving",
        dha: "120mg"
      }
    },
    {
      name: "NOW Foods Omega 3",
      brand: "NOW Foods",
      category: "Omega 3",
      size: "100 softgels",
      price: 1299,
      oldPrice: 1599,
      discount: 19,
      rating: 4.5,
      reviews: 420,
      stock: 35,
      description: "Molecularly distilled omega 3 fish oil",
      images: ["https://example.com/now-omega3.jpg"],
      nutrition: {
        epa: "360mg per serving",
        dha: "240mg"
      }
    },
    // Snacks
    {
      name: "MuscleBlaze Protein Bar",
      brand: "MuscleBlaze",
      category: "Snacks",
      size: "12 bars",
      price: 599,
      oldPrice: 749,
      discount: 20,
      rating: 4.2,
      reviews: 680,
      stock: 80,
      description: "High protein snack bars with great taste",
      images: ["https://example.com/muscleblaze-protein-bar.jpg"],
      nutrition: {
        protein: "20g per bar",
        calories: "220 kcal",
        carbs: "20g",
        fat: "8g"
      }
    },
    {
      name: "Quest Protein Bar",
      brand: "Quest",
      category: "Snacks",
      size: "12 bars",
      price: 1799,
      oldPrice: 2199,
      discount: 18,
      rating: 4.3,
      reviews: 890,
      stock: 45,
      description: "Low carb protein bars with zero sugar added",
      images: ["https://example.com/quest-protein-bar.jpg"],
      nutrition: {
        protein: "21g per bar",
        calories: "190 kcal",
        carbs: "23g",
        fat: "8g"
      }
    },
    // Miscellaneous
    {
      name: "MuscleBlaze Shaker",
      brand: "MuscleBlaze",
      category: "Miscellaneous",
      size: "600ml",
      price: 299,
      oldPrice: 399,
      discount: 25,
      rating: 4.5,
      reviews: 950,
      stock: 120,
      description: "Protein shaker bottle with mixer ball",
      images: ["https://example.com/muscleblaze-shaker.jpg"],
      nutrition: {}
    },
    {
      name: "ON Shaker Bottle",
      brand: "Optimum Nutrition",
      category: "Miscellaneous",
      size: "700ml",
      price: 499,
      oldPrice: 599,
      discount: 17,
      rating: 4.4,
      reviews: 720,
      stock: 85,
      description: "Premium shaker bottle with measurement markings",
      images: ["https://example.com/on-shaker.jpg"],
      nutrition: {}
    }
  ];

  console.log('Seeding products...');
  
  // Save to both Firebase (if available) and mock file
  try {
    for (const product of products) {
      await db.collection('products').add({
        ...product,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      console.log(`Added: ${product.name}`);
    }

    // Save to mock data file
    const dataPath = path.join(__dirname, 'mock-data.json');
    const existingData = fs.existsSync(dataPath) ? JSON.parse(fs.readFileSync(dataPath, 'utf8')) : {};
    existingData.products = products.map((p, index) => ({ 
      ...p, 
      id: index.toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    fs.writeFileSync(dataPath, JSON.stringify(existingData, null, 2));
    console.log('Mock data saved to file');

  } catch (error) {
    console.error('Error seeding products:', error);
  }
  
  console.log('Products seeded successfully');
};

// Run seeding
seedProducts().catch(console.error);