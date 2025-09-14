<?php

namespace App\Http\Controllers\Api;

/**
 * @OA\Schema(
 *     schema="Event",
 *     required={"name", "start_date", "end_date", "location", "capacity"},
 *     @OA\Property(
 *         property="id",
 *         type="integer",
 *         format="int64",
 *         description="The unique identifier of the event",
 *         example=1
 *     ),
 *     @OA\Property(
 *         property="name",
 *         type="string",
 *         description="The name of the event",
 *         example="Concierto de Rock"
 *     ),
 *     @OA\Property(
 *         property="description",
 *         type="string",
 *         description="A detailed description of the event",
 *         example="Un concierto increíble con las mejores bandas de rock"
 *     ),
 *     @OA\Property(
 *         property="start_date",
 *         type="string",
 *         format="date-time",
 *         description="The start date and time of the event",
 *         example="2025-12-31 20:00:00"
 *     ),
 *     @OA\Property(
 *         property="end_date",
 *         type="string",
 *         format="date-time",
 *         description="The end date and time of the event",
 *         example="2026-01-01 02:00:00"
 *     ),
 *     @OA\Property(
 *         property="location",
 *         type="string",
 *         description="The location where the event will take place",
 *         example="Estadio Nacional, Santiago"
 *     ),
 *     @OA\Property(
 *         property="capacity",
 *         type="integer",
 *         description="Maximum number of attendees allowed",
 *         example=1000
 *     ),
 *     @OA\Property(
 *         property="created_at",
 *         type="string",
 *         format="date-time",
 *         description="The timestamp when the event was created",
 *         readOnly=true
 *     ),
 *     @OA\Property(
 *         property="updated_at",
 *         type="string",
 *         format="date-time",
 *         description="The timestamp when the event was last updated",
 *         readOnly=true
 *     )
 * )
 */
class EventSchema
{
    // This class is only used for Swagger documentation
}
