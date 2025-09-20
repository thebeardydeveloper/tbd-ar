import React from 'react';

import styles from './logo.module.scss';

interface LogoProps {
  image: string;
  altText: string;
}

export default function Logo({ image, altText }: LogoProps) {
  return (
    <div className={styles.logoWrapper}>
      <img src={`/images/${image}`} alt={altText} />
    </div>
  );
}