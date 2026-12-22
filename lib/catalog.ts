const base = 'https://fellakte.de/en';
function entry(title:string, summary:string, path:string){
  return {title,summary,url:base+path};
}
export const features = [
  entry('Vaccination record','Review vaccination details from photographed paperwork and receive booster reminders.','/features/vaccination-record'),
  entry('Medication reminders','Set times and amounts for scheduled doses and receive push reminders. Basic reminders are included in Free.','/features/medication-reminders')
];
export const plans = [
  entry('Free','One editable pet record.','/pricing'),
  entry('Pro','Three editable pet records, PDF export and family sharing for up to three people.','/pricing'),
  entry('Premium','See the comparison for current allowances and billing options.','/pricing'),
  entry('Lifetime','One-time purchase option. Check the pricing page for current terms.','/pricing')
];
export const help = [
  entry('Help and common questions','Read the frequently asked questions on the public homepage.','#faq'),
  entry('Platform availability','The FellAkte homepage links to the Apple App Store and Google Play for iOS and Android.',''),
  ...features
];
export const links = [help[0],help[1],entry('Feature directory','Browse all public product features.','/features'),entry('Plan comparison','Compare subscription options.','/pricing')];
