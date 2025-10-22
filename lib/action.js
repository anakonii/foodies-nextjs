'use server';

import { redirect } from "next/navigation";
import { saveMeal } from "./meals";
import { revalidatePath } from "next/cache";

function isEmptyValue(value){
  return !value || value.trim() === '';
}

export async function shareMeal(prevState, formData) {
    const meal = {
      creator: formData.get('name'),
      creator_email: formData.get('email'),
      title: formData.get('title'),
      summary: formData.get('summary'),
      instructions: formData.get('instructions'),
      image: formData.get('image'),
    };

    if(isEmptyValue(meal.title) || isEmptyValue(meal.creator) || isEmptyValue(meal.creator_email) || isEmptyValue(meal.summary) || isEmptyValue(meal.instructions) || !meal.creator_email.includes('@') || !meal.image || meal.image.size === 0){
      return {
        message: 'Invalid input'
      };
    }

    await saveMeal(meal);
    revalidatePath('/meals', 'page');
    redirect('/meals');
  }