import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { type, quantity } = body

    const productId = params.id

    // Check if product exists
    const product = await db.product.findUnique({
      where: { id: productId }
    })

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    let updatedProduct

    if (type === 'restock') {
      // Add inventory
      updatedProduct = await db.product.update({
        where: { id: productId },
        data: {
          inventory: {
            increment: parseInt(quantity) || 0
          },
          inStock: true,
          status: 'ACTIVE'
        }
      })
    } else if (type === 'adjust') {
      // Set inventory to specific value
      updatedProduct = await db.product.update({
        where: { id: productId },
        data: {
          inventory: parseInt(quantity) || 0,
          inStock: parseInt(quantity) > 0,
          status: parseInt(quantity) > 0 ? 'ACTIVE' : 'OUT_OF_STOCK'
        }
      })
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid inventory operation type' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      data: updatedProduct,
      message: `Inventory ${type === 'restock' ? 'restocked' : 'adjusted'} successfully`
    })
  } catch (error) {
    console.error('Error updating inventory:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update inventory' },
      { status: 500 }
    )
  }
}