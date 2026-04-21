import { redirect } from 'next/navigation';

/** آدرس رسمی محصول: `/commission/calculate` */
export default function CalculatorLegacyRedirect() {
  redirect('/commission/calculate');
}
