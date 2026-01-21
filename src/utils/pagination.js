export const buildPaginationLink = (req, pageNum, perPage, filters) => {
  const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}${req.path}`;
  const params = new URLSearchParams();
  
  // Add all filters dynamically
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });
  
  params.append('page', pageNum);
  params.append('limit', perPage);
  
  return `${baseUrl}?${params.toString()}`;
};

export const buildPaginationResponse = (req, currentPage, perPage, total, filters) => {
    const lastPage = Math.ceil(total/perPage);

    return {
        currentPage,
        perPage,
        total,
        lastPage,
        previous: currentPage > 1 ? buildPaginationLink(req, currentPage - 1, perPage, filters) : null,
        next: currentPage < lastPage ? buildPaginationLink(req, currentPage + 1, perPage, filters) : null
    };
};