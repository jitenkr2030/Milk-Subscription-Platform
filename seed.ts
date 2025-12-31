import { db } from './src/lib/db'

async function seed() {
  try {
    // Create categories
    const milkCategory = await db.productCategory.create({
      data: {
        name: 'Milk',
        description: 'Fresh dairy milk products',
        icon: 'milk'
      }
    })

    const organicCategory = await db.productCategory.create({
      data: {
        name: 'Organic',
        description: 'USDA certified organic dairy products',
        icon: 'leaf'
      }
    })

    const specialtyCategory = await db.productCategory.create({
      data: {
        name: 'Specialty',
        description: 'Specialty dairy products',
        icon: 'star'
      }
    })

    // Create products
    await db.product.createMany({
      data: [
        {
          name: 'Fresh Whole Milk',
          description: 'Farm-fresh whole milk from grass-fed cows. Rich in calcium and vitamins.',
          price: 4.99,
          originalPrice: 6.99,
          sku: 'MILK-WHOLE-001',
          categoryId: milkCategory.id,
          subcategory: 'Whole Milk',
          brand: 'Farm Fresh',
          unit: 'liters',
          size: 1,
          image: '/api/placeholder/200/200',
          images: JSON.stringify(['/api/placeholder/200/200', '/api/placeholder/200/200']),
          nutritionalInfo: JSON.stringify({
            calories: 150,
            protein: 8,
            fat: 8,
            carbohydrates: 12,
            calcium: 300
          }),
          allergenInfo: JSON.stringify(['milk']),
          tags: JSON.stringify(['fresh', 'pasteurized', 'grass-fed']),
          isActive: true,
          isFeatured: true,
          inventory: 100,
          lowStockThreshold: 10
        },
        {
          name: 'Organic 2% Milk',
          description: 'USDA certified organic reduced-fat milk. Perfect for health-conscious families.',
          price: 5.49,
          originalPrice: 7.49,
          sku: 'MILK-ORG-2PCT-001',
          categoryId: organicCategory.id,
          subcategory: 'Reduced Fat',
          brand: 'Organic Valley',
          unit: 'liters',
          size: 1,
          image: '/api/placeholder/200/200',
          images: JSON.stringify(['/api/placeholder/200/200']),
          nutritionalInfo: JSON.stringify({
            calories: 120,
            protein: 8,
            fat: 5,
            carbohydrates: 12,
            calcium: 300
          }),
          allergenInfo: JSON.stringify(['milk']),
          tags: JSON.stringify(['organic', 'usda-certified', 'reduced-fat']),
          isActive: true,
          isFeatured: true,
          inventory: 75,
          lowStockThreshold: 10
        },
        {
          name: 'Lactose-Free Milk',
          description: 'Easy to digest lactose-free milk with same great taste as regular milk.',
          price: 5.99,
          originalPrice: 7.99,
          sku: 'MILK-LF-001',
          categoryId: specialtyCategory.id,
          subcategory: 'Lactose-Free',
          brand: 'Lactaid',
          unit: 'liters',
          size: 1,
          image: '/api/placeholder/200/200',
          images: JSON.stringify(['/api/placeholder/200/200']),
          nutritionalInfo: JSON.stringify({
            calories: 140,
            protein: 8,
            fat: 8,
            carbohydrates: 12,
            calcium: 300
          }),
          allergenInfo: JSON.stringify(['milk']),
          tags: JSON.stringify(['lactose-free', 'easy-digest', 'enzyme-treated']),
          isActive: true,
          isFeatured: false,
          inventory: 50,
          lowStockThreshold: 8
        },
        {
          name: 'Chocolate Milk',
          description: 'Delicious chocolate-flavored milk. Perfect treat for kids and adults.',
          price: 4.49,
          originalPrice: 5.99,
          sku: 'MILK-CHOC-001',
          categoryId: specialtyCategory.id,
          subcategory: 'Flavored',
          brand: 'Farm Fresh',
          unit: 'liters',
          size: 1,
          image: '/api/placeholder/200/200',
          images: JSON.stringify(['/api/placeholder/200/200']),
          nutritionalInfo: JSON.stringify({
            calories: 180,
            protein: 8,
            fat: 8,
            carbohydrates: 24,
            calcium: 300
          }),
          allergenInfo: JSON.stringify(['milk', 'soy']),
          tags: JSON.stringify(['chocolate', 'flavored', 'kids-favorite']),
          isActive: true,
          isFeatured: false,
          inventory: 60,
          lowStockThreshold: 10
        },
        {
          name: 'Skim Milk',
          description: 'Fat-free milk with all the calcium and protein, none of the fat.',
          price: 3.99,
          originalPrice: 5.49,
          sku: 'MILK-SKIM-001',
          categoryId: milkCategory.id,
          subcategory: 'Fat-Free',
          brand: 'Farm Fresh',
          unit: 'liters',
          size: 1,
          image: '/api/placeholder/200/200',
          images: JSON.stringify(['/api/placeholder/200/200']),
          nutritionalInfo: JSON.stringify({
            calories: 90,
            protein: 8,
            fat: 0,
            carbohydrates: 12,
            calcium: 300
          }),
          allergenInfo: JSON.stringify(['milk']),
          tags: JSON.stringify(['fat-free', 'skim', 'low-calorie']),
          isActive: true,
          isFeatured: false,
          inventory: 80,
          lowStockThreshold: 10
        }
      ]
    })

    console.log('Database seeded successfully!')
  } catch (error) {
    console.error('Error seeding database:', error)
  } finally {
    await db.$disconnect()
  }
}

seed()