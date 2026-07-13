"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// Definición del catálogo estándar que se creará por defecto con cada evento
const baseCatalogItems = [
  { type: "recycled_accepted", name: "Plástico PET", unit: "kg" },
  { type: "recycled_accepted", name: "Papel y Cartón", unit: "kg" },
  { type: "recycled_accepted", name: "Vidrio (Botellas)", unit: "kg" },
  { type: "recycled_accepted", name: "Latas de Aluminio", unit: "kg" },
  { type: "food_offered", name: "Arroz Extra", unit: "kg" },
  { type: "food_offered", name: "Azúcar Rubia", unit: "kg" },
  { type: "food_offered", name: "Papel Higiénico", unit: "unidad" },
  { type: "food_offered", name: "Fideos", unit: "paquete" },
  { type: "food_offered", name: "Aceite Vegetal", unit: "botella" },
  { type: "food_offered", name: "Atún", unit: "lata" },
  { type: "food_offered", name: "Leche Evaporada", unit: "lata" },
  { type: "food_offered", name: "Lentejas", unit: "kg" },
];

export async function createEventAction(prevState: any, formData: FormData) {
  const location = formData.get("location")?.toString().trim();
  const event_date = formData.get("event_date")?.toString();
  const status = formData.get("status")?.toString() as "upcoming" | "active" | "completed";

  if (!location || !event_date || !status) {
    return { error: "Todos los campos son obligatorios" };
  }

  let shouldRedirect = false;

  try {
    // 1. Insertar el evento
    const insertResult = await db.execute({
      sql: "INSERT INTO barter_event (location, event_date, status) VALUES (?, ?, ?)",
      args: [location, event_date, status],
    });

    const newEventId = Number(insertResult.lastInsertRowid);

    // 2. Insertar automáticamente los 12 ítems del catálogo para este evento
    for (const item of baseCatalogItems) {
      await db.execute({
        sql: "INSERT INTO event_catalog (barter_event_id, type, name, unit) VALUES (?, ?, ?, ?)",
        args: [newEventId, item.type, item.name, item.unit],
      });
    }

    shouldRedirect = true;
  } catch (error) {
    console.error("Error en createEventAction:", error);
    return { error: "Ocurrió un error al crear el evento." };
  }

  if (shouldRedirect) {
    revalidatePath("/admin");
    revalidatePath("/");
    redirect("/admin");
  }
}

export async function updateEventAction(prevState: any, formData: FormData) {
  const idStr = formData.get("barter_event_id")?.toString();
  const location = formData.get("location")?.toString().trim();
  const event_date = formData.get("event_date")?.toString();
  const status = formData.get("status")?.toString();

  const eventId = Number(idStr);

  if (isNaN(eventId) || !location || !event_date || !status) {
    return { error: "Todos los campos son obligatorios" };
  }

  let shouldRedirect = false;

  try {
    await db.execute({
      sql: "UPDATE barter_event SET location = ?, event_date = ?, status = ? WHERE barter_event_id = ?",
      args: [location, event_date, status, eventId],
    });
    shouldRedirect = true;
  } catch (error) {
    console.error("Error en updateEventAction:", error);
    return { error: "Ocurrió un error al actualizar el evento." };
  }

  if (shouldRedirect) {
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath(`/events/${eventId}`);
    redirect("/admin");
  }
}

export async function deleteEventAction(eventId: number): Promise<void> {
  try {
    await db.execute({
      sql: "DELETE FROM barter_event WHERE barter_event_id = ?",
      args: [eventId],
    });
    revalidatePath("/admin");
    revalidatePath("/");
  } catch (error) {
    console.error("Error en deleteEventAction:", error);
  }
}

export async function createTransactionAction(prevState: any, formData: FormData) {
  const eventIdStr = formData.get("barter_event_id")?.toString();
  const userIdStr = formData.get("user_id")?.toString();

  const eventId = Number(eventIdStr);
  const userId = Number(userIdStr);

  if (isNaN(eventId) || isNaN(userId)) {
    return { error: "Debe seleccionar un evento activo y un usuario." };
  }

  let shouldRedirect = false;

  try {
    // 1. Obtener catálogo del evento
    const catalogResult = await db.execute({
      sql: "SELECT event_catalog_id, name, type FROM event_catalog WHERE barter_event_id = ?",
      args: [eventId],
    });

    if (catalogResult.rows.length === 0) {
      return { error: "El evento seleccionado no tiene un catálogo configurado." };
    }

    // Mapear nombres a IDs
    const catalogMap: Record<string, { id: number; type: string }> = {};
    for (const row of catalogResult.rows) {
      catalogMap[row.name as string] = {
        id: Number(row.event_catalog_id),
        type: row.type as string,
      };
    }

    // 2. Procesar inputs de cantidades del formulario y calcular puntos ganados
    const detailsToInsert: { catalogItemId: number; quantity: number; action: "given" | "received" }[] = [];
    let pointsEarned = 0;
    const POINTS_MAPPING: Record<string, number> = {
      "Plástico PET": 10,
      "Latas de Aluminio": 15,
      "Papel y Cartón": 5,
      "Vidrio (Botellas)": 3,
    };

    for (const item of baseCatalogItems) {
      const formKey = `qty_${item.name.replace(/\s+/g, "_")}`;
      const qtyStr = formData.get(formKey)?.toString();
      const qty = qtyStr ? parseFloat(qtyStr) : 0;

      if (!isNaN(qty) && qty > 0) {
        const catInfo = catalogMap[item.name];
        if (catInfo) {
          detailsToInsert.push({
            catalogItemId: catInfo.id,
            quantity: qty,
            action: catInfo.type === "recycled_accepted" ? "given" : "received",
          });

          if (catInfo.type === "recycled_accepted") {
            const pointsPerKg = POINTS_MAPPING[item.name] || 0;
            pointsEarned += Math.floor(qty * pointsPerKg);
          }
        }
      }
    }

    if (detailsToInsert.length === 0) {
      return { error: "Debe registrar al menos un material entregado o un alimento recibido." };
    }

    // 3. Crear cabecera de transacción
    const nowStr = new Date().toISOString();
    const txInsert = await db.execute({
      sql: 'INSERT INTO "transaction" (user_id, barter_event_id, created_at) VALUES (?, ?, ?)',
      args: [userId, eventId, nowStr],
    });

    const newTxId = Number(txInsert.lastInsertRowid);

    // 4. Insertar detalles
    for (const detail of detailsToInsert) {
      await db.execute({
        sql: 'INSERT INTO "transaction_detail" (transaction_id, event_catalog_id, quantity, action) VALUES (?, ?, ?, ?)',
        args: [newTxId, detail.catalogItemId, detail.quantity, detail.action],
      });
    }

    // 5. Acreditar puntos al usuario reciclador
    if (pointsEarned > 0) {
      await db.execute({
        sql: "UPDATE user SET points = points + ? WHERE user_id = ?",
        args: [pointsEarned, userId],
      });
    }

    shouldRedirect = true;
  } catch (error) {
    console.error("Error en createTransactionAction:", error);
    return { error: "Ocurrió un error al registrar el trueque." };
  }

  if (shouldRedirect) {
    revalidatePath("/admin");
    revalidatePath("/dashboard");
    redirect("/admin");
  }
}

export async function deleteTransactionAction(transactionId: number): Promise<void> {
  try {
    await db.execute({
      sql: 'DELETE FROM "transaction" WHERE transaction_id = ?',
      args: [transactionId],
    });
    revalidatePath("/admin");
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Error en deleteTransactionAction:", error);
  }
}
