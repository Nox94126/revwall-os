export async function fetchWooCommerce(endpoint: string) {
  const url = `${process.env.WOOCOMMERCE_URL}/wp-json/wc/v3/${endpoint}`
  
  console.log(`Fetching from WooCommerce: ${url}`)
  
  // Create basic auth
  const credentials = Buffer.from(
    `${process.env.WOOCOMMERCE_CONSUMER_KEY}:${process.env.WOOCOMMERCE_CONSUMER_SECRET}`
  ).toString("base64")

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  })

  if (!response.ok) {
    let errorMsg = `WooCommerce API Error: ${response.statusText}`
    try {
      const errorText = await response.text()
      console.error("WooCommerce API Error Response Text:", errorText)
      
      let errorData
      try {
        errorData = JSON.parse(errorText)
        console.error("WooCommerce API Error Details:", errorData)
        if (errorData.message) {
          errorMsg = `WooCommerce API Error: ${errorData.message}`
        }
      } catch (parseErr) {
        // If not JSON, just use the text
        errorMsg = `WooCommerce API Error: ${response.statusText} - ${errorText}`
      }
    } catch (parseErr) {
      console.error("Failed to read WooCommerce error response")
    }
    throw new Error(errorMsg)
  }

  return response.json()
}