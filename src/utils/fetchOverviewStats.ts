export async function fetchOverviewStats(API_BASE_URL: string) {
  const token = localStorage.getItem("token");
  
  if (!token) {
    console.error("No authentication token found");
    return null;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/overview`, {
      method: "GET",
      headers: {
        Authorization: `${token}`,
        "Content-Type": "application/json",
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch overview stats: ${response.status}`);
    }
    
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error fetching overview stats:", error);
    return null;
  }
}