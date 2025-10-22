import sql from 'better-sqlite3';
import fs from 'node:fs';
import slugify from 'slugify';
import xss from 'xss';

const db = sql('meals.db');

export async function getMeals() {
    return db.prepare('SELECT * FROM meals').all();
}

export function getMeal(slug) {
    return db.prepare('SELECT * FROM meals WHERE slug = ?').get(slug);
}

export async function saveMeal(meal) {
    const slug = slugify(meal.title, { lower: true });
    const instructions = xss(meal.instructions);

    const extension = meal.image.name.split('.').pop();
    const fileName = `${slug}.${extension}`;

    const stream = fs.createWriteStream(`public/images/meals/${fileName}`);
    const bufferedImage = await meal.image.arrayBuffer();
    stream.write(Buffer.from(bufferedImage), (error) => {
        if (error) {
            throw new Error('Failed to save image.');
        }
    });

    meal.image = `/images/meals/${fileName}`;

    db.prepare(
        `INSERT INTO meals (creator, creator_email, title, summary, instructions, image, slug) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
        meal.creator,
        meal.creator_email,
        meal.title,
        meal.summary,
        instructions,
        meal.image,
        slug
    );
}