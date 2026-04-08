import { Link } from 'react-router-dom';

export const ItemCard = ({ item, onCardClick }) => {
  const handleClick = () => {
    onCardClick?.(item._id);
  };

  const image = item.images && item.images.length > 0 ? item.images[0]?.url : 'https://via.placeholder.com/300x200?text=No+Image';

  return (
    <Link
      to={`/item/${item._id}`}
      className='bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200 transform hover:-translate-y-1'
    >
      <div className='relative pb-2/3 bg-gray-200 h-48 overflow-hidden'>
        <img
          src={image}
          alt={item.title}
          className='w-full h-full object-cover hover:scale-110 transition-transform duration-300'
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
          }}
        />
        {item.condition && (
          <span className='absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full'>
            {item.condition}
          </span>
        )}
      </div>

      <div className='p-4'>
        <h3 className='font-semibold text-gray-900 line-clamp-2 mb-2 text-base'>
          {item.title}
        </h3>

        <p className='text-sm text-gray-600 line-clamp-1 mb-3'>
          {item.location?.address}
        </p>

        <div className='flex justify-between items-center mb-2'>
          <span className='font-bold text-blue-600 text-lg'>
            ₹{item.pricePerDay}/day
          </span>
          {item.distance !== undefined && (
            <span className='text-xs text-gray-500'>
              {item.distance.toFixed(1)} km
            </span>
          )}
        </div>

        <div className='flex justify-between items-center text-sm text-gray-600'>
          <div className='flex items-center gap-1'>
            <span>⭐</span>
            <span>{item.rating?.toFixed(1) || 'N/A'}</span>
            <span className='text-xs'>({item.totalRatings || 0})</span>
          </div>
          <span className='text-xs text-gray-500'>{item.views || 0} views</span>
        </div>

        {item.owner && (
          <div className='mt-3 pt-3 border-t border-gray-200 flex items-center gap-2'>
            {item.owner.avatar && (
              <img
                src={item.owner.avatar}
                alt={item.owner.name}
                className='w-6 h-6 rounded-full'
              />
            )}
            <span className='text-xs text-gray-700'>{item.owner.name}</span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default ItemCard;
