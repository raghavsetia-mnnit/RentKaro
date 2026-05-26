import React from 'react';
import { Link } from 'react-router';
import { Item } from '../../types';
import { Star, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface ItemCardProps {
  item: Item;
}

export function ItemCard({ item }: ItemCardProps) {
  return (
    <Link to={`/item/${item._id}`}>
      <motion.div
        whileHover={{ y: -4 }}
        className="bg-card rounded-xl overflow-hidden border border-border hover:shadow-lg transition-shadow"
      >
        <div className="aspect-[4/3] overflow-hidden">
          <img
            src={item.images[0]}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-4">
          <h3 className="mb-2 line-clamp-1">{item.title}</h3>
          <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>{item.rating}</span>
              <span>({item.reviewCount})</span>
            </div>
            {item.distance !== undefined && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{item.distance} mi</span>
                </div>
              </>
            )}
          </div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-2xl">${item.pricePerDay}</span>
              <span className="text-muted-foreground">/day</span>
            </div>
            {item.owner && (
              <div className="flex items-center gap-2">
                {item.owner.avatar && (
                  <img
                    src={item.owner.avatar}
                    alt={item.owner.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
