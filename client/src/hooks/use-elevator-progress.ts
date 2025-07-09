import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { FloorProgress, InsertFloorProgress } from '@shared/schema';

export function useElevatorProgress(userId: number) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: floors, isLoading } = useQuery<FloorProgress[]>({
    queryKey: ['/api/floors', userId],
  });

  const { data: currentFloorData } = useQuery<FloorProgress | null>({
    queryKey: ['/api/floors', userId, 'current'],
    queryFn: async () => {
      const floors = await queryClient.getQueryData<FloorProgress[]>(['/api/floors', userId]);
      return floors?.find(floor => floor.unlocked && !floor.completed) || null;
    },
    enabled: !!floors,
  });

  const updateFloorProgressMutation = useMutation({
    mutationFn: async ({ floor, updates }: { floor: number; updates: Partial<FloorProgress> }) => {
      const response = await apiRequest('PATCH', `/api/floors/${userId}/${floor}`, updates);
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/floors', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/floors', userId, variables.floor] });
      queryClient.invalidateQueries({ queryKey: ['/api/user', userId] });
      
      toast({
        title: "Progress Updated",
        description: `Floor ${variables.floor} progress has been updated.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update floor progress.",
        variant: "destructive",
      });
    },
  });

  const unlockFloorMutation = useMutation({
    mutationFn: async (floor: number) => {
      const response = await apiRequest('POST', `/api/floors/${userId}/${floor}/unlock`);
      return response.json();
    },
    onSuccess: (data, floor) => {
      queryClient.invalidateQueries({ queryKey: ['/api/floors', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/user', userId] });
      
      toast({
        title: "Floor Unlocked!",
        description: `You've unlocked Floor ${floor}! New challenges await.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to unlock floor.",
        variant: "destructive",
      });
    },
  });

  const completeExercise = async (floor: number, exerciseScore: number) => {
    const floorProgress = floors?.find(f => f.floor === floor);
    if (!floorProgress) return;

    const newExercisesCompleted = floorProgress.exercisesCompleted + 1;
    const newAccuracyScore = floorProgress.accuracyScore 
      ? (floorProgress.accuracyScore + exerciseScore) / 2
      : exerciseScore;

    const updates: Partial<FloorProgress> = {
      exercisesCompleted: newExercisesCompleted,
      accuracyScore: newAccuracyScore,
    };

    // Check if floor is completed
    if (newExercisesCompleted >= floorProgress.totalExercises) {
      updates.completed = true;
      updates.completedAt = new Date();
    }

    await updateFloorProgressMutation.mutateAsync({ floor, updates });

    // Check if next floor should be unlocked
    if (updates.completed && floor < 5) {
      const nextFloor = floors?.find(f => f.floor === floor + 1);
      if (nextFloor && !nextFloor.unlocked) {
        await unlockFloorMutation.mutateAsync(floor + 1);
      }
    }
  };

  const getFloorRequirements = (floor: number) => {
    const requirements = {
      1: { minAccuracy: 0.7, minExercises: 15 },
      2: { minAccuracy: 0.75, minExercises: 16 },
      3: { minAccuracy: 0.8, minExercises: 17 },
      4: { minAccuracy: 0.85, minExercises: 18 },
      5: { minAccuracy: 0.9, minExercises: 18 },
    };
    return requirements[floor as keyof typeof requirements];
  };

  const canAdvanceToNextFloor = (floor: number) => {
    const floorProgress = floors?.find(f => f.floor === floor);
    if (!floorProgress) return false;

    const requirements = getFloorRequirements(floor);
    if (!requirements) return false;

    return (
      floorProgress.exercisesCompleted >= requirements.minExercises &&
      (floorProgress.accuracyScore || 0) >= requirements.minAccuracy
    );
  };

  const getFloorProgress = (floor: number) => {
    return floors?.find(f => f.floor === floor);
  };

  const getCurrentFloor = () => {
    if (!floors) return 1;
    
    // Find the highest unlocked floor
    const unlockedFloors = floors.filter(f => f.unlocked);
    if (unlockedFloors.length === 0) return 1;
    
    return Math.max(...unlockedFloors.map(f => f.floor));
  };

  const getProgressPercentage = (floor: number) => {
    const floorProgress = getFloorProgress(floor);
    if (!floorProgress) return 0;
    
    return Math.round((floorProgress.exercisesCompleted / floorProgress.totalExercises) * 100);
  };

  return {
    floors,
    currentFloorData,
    isLoading,
    completeExercise,
    updateFloorProgress: updateFloorProgressMutation.mutate,
    unlockFloor: unlockFloorMutation.mutate,
    getFloorRequirements,
    canAdvanceToNextFloor,
    getFloorProgress,
    getCurrentFloor,
    getProgressPercentage,
    isUpdating: updateFloorProgressMutation.isPending,
    isUnlocking: unlockFloorMutation.isPending,
  };
}
