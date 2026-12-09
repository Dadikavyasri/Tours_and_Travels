import { isSupabaseConfigured, supabase } from '../lib/supabase';

export async function fetchDashboardAnalytics() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const [packagesRes, enquiriesRes, viewsRes, galleryRes] = await Promise.all([
    supabase
      .from('tour_packages')
      .select('id, title, slug, destination, category, price, is_published, is_featured, created_at'),
    supabase
      .from('enquiries')
      .select('id, full_name, phone, email, package_id, destination_or_package, preferred_travel_date, travellers_count, status, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('package_views')
      .select('id, package_id, viewed_at'),
    supabase
      .from('gallery_images')
      .select('id, is_published'),
  ]);

  if (packagesRes.error) throw new Error(packagesRes.error.message);
  if (enquiriesRes.error) throw new Error(enquiriesRes.error.message);
  if (viewsRes.error) throw new Error(viewsRes.error.message);
  if (galleryRes.error) throw new Error(galleryRes.error.message);

  const packages = packagesRes.data || [];
  const enquiries = enquiriesRes.data || [];
  const views = viewsRes.data || [];
  const galleryImages = galleryRes.data || [];

  const statusCounts = {
    Pending: 0,
    Contacted: 0,
    'In Progress': 0,
    Confirmed: 0,
    Cancelled: 0,
    Closed: 0,
  };

  enquiries.forEach((item) => {
    if (statusCounts[item.status] !== undefined) {
      statusCounts[item.status] += 1;
    }
  });

  // Group enquiries by month (last 6 months based on real records)
  const monthBuckets = new Map();
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    monthBuckets.set(key, { month: label, enquiries: 0 });
  }

  enquiries.forEach((item) => {
    const d = new Date(item.created_at);
    if (!Number.isNaN(d.getTime())) {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthBuckets.has(key)) {
        monthBuckets.get(key).enquiries += 1;
      }
    }
  });

  // Popular packages computed strictly from real package_views + enquiries
  const viewCountsByPkg = new Map();
  views.forEach((v) => {
    viewCountsByPkg.set(v.package_id, (viewCountsByPkg.get(v.package_id) || 0) + 1);
  });

  const enquiryCountsByPkg = new Map();
  enquiries.forEach((e) => {
    if (e.package_id) {
      enquiryCountsByPkg.set(e.package_id, (enquiryCountsByPkg.get(e.package_id) || 0) + 1);
    }
  });

  const popularPackages = packages
    .map((pkg) => ({
      id: pkg.id,
      title: pkg.title,
      destination: pkg.destination,
      slug: pkg.slug,
      is_published: pkg.is_published,
      views: viewCountsByPkg.get(pkg.id) || 0,
      enquiries: enquiryCountsByPkg.get(pkg.id) || 0,
    }))
    .sort((a, b) => b.enquiries - a.enquiries || b.views - a.views)
    .slice(0, 6);

  // Category breakdown of packages
  const categoryMap = new Map();
  packages.forEach((pkg) => {
    categoryMap.set(pkg.category, (categoryMap.get(pkg.category) || 0) + 1);
  });
  const categoryBreakdown = Array.from(categoryMap.entries()).map(([name, count]) => ({
    name,
    count,
  }));

  const statusChartData = Object.entries(statusCounts).map(([status, count]) => ({
    status,
    count,
  }));

  return {
    summary: {
      totalPackages: packages.length,
      publishedPackages: packages.filter((p) => p.is_published).length,
      totalEnquiries: enquiries.length,
      pendingEnquiries: statusCounts.Pending,
      contactedEnquiries: statusCounts.Contacted,
      inProgressEnquiries: statusCounts['In Progress'],
      confirmedEnquiries: statusCounts.Confirmed,
      cancelledEnquiries: statusCounts.Cancelled,
      closedEnquiries: statusCounts.Closed,
      totalViews: views.length,
      totalGalleryImages: galleryImages.length,
    },
    recentEnquiries: enquiries.slice(0, 5),
    popularPackages,
    enquiriesOverTime: Array.from(monthBuckets.values()),
    statusChartData,
    categoryBreakdown,
  };
}
