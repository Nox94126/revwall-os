export const dynamic = "force-dynamic";

import { NextResponse } from "next/server"
import { fetchWooCommerce } from "@/lib/woocommerce"

export async function GET() {
  try {
    const orders = await fetchWooCommerce("orders?per_page=20&order=desc&orderby=date")
    return NextResponse.json({ success: true, orders })
  } catch (error: any) {
    console.error("Error fetching WooCommerce orders:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}
