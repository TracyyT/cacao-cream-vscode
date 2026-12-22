export const roastLevel = (temp: number): string => {
<<<<<<< HEAD
  return temp > 130 ? 'dark' : 'medium';
=======
  return temp > 125 ? 'dark' : temp > 110 ? 'medium' : 'light';
>>>>>>> feature/lighter-roasts
};
