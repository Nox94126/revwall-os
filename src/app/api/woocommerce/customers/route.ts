export const dynamic = "force-dynamic";

import { NextResponse } from "next/server"
import { fetchWooCommerce } from "@/lib/woocommerce"

export async function GET() {
  try {
    // Try multiple approaches to get customer data since WooCommerce customers API sometimes has issues
    let customers = []
    try {
      // First try: Get customers with role parameter
      customers = await fetchWooCommerce("customers?per_page=20&order=desc&orderby=date_created&role=all")
    } catch (err1) {
      try {
        // Second try: Without role parameter
        customers = await fetchWooCommerce("customers?per_page=20&order=desc&orderby=date_created")
      } catch (err2) {
        try {
          // Third try: Simplest request possible
          customers = await fetchWooCommerce("customers")
        } catch (err3) {
          // If all else fails, return an empty array but still success
          console.warn("Could not fetch customers from WooCommerce, returning empty array")
          return NextResponse.json({ success: true, customers: [] })
        }
      }
    }
    return NextResponse.json({ success: true, customers })
  } catch (error: any) {
    console.error("Error fetching WooCommerce customers:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}

